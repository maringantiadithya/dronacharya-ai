
'use server';

/**
 * @fileOverview A lesson notes to story AI agent.
 *
 * - generateStoriesFromLessonNotes - A function that handles the story generation process.
 * - GenerateStoriesInput - The input type for the generateStoriesFromLessonNotes function.
 * - GenerateStoriesOutput - The return type for the generateStoriesFromLessonNotes function.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'genkit';
import { PLACEHOLDER_IMAGE_DATA_URI } from '@/services/placeholder';

const GenerateStoriesInputSchema = z.object({
  lessonNotes: z
    .string()
    .describe('Lesson notes to be converted into a story.'),
  ageGroup: z
    .string()
    .describe('The age group the story is tailored to (e.g., 5-7, 8-10, 11-13).'),
});
export type GenerateStoriesInput = z.infer<typeof GenerateStoriesInputSchema>;

const StorySlideSchema = z.object({
  paragraph: z.string().describe("A paragraph of the story."),
  imagePrompt: z.string().describe("A simple, descriptive prompt for an image to illustrate this specific paragraph."),
  imageDataUri: z.string().optional().describe("The data URI of the generated image for this slide."),
});

const GenerateStoriesOutputSchema = z.object({
  title: z.string().describe("The title of the generated story."),
  slides: z.array(StorySlideSchema).describe('An array of generated story slides, each with a paragraph and an image.'),
});
export type GenerateStoriesOutput = z.infer<typeof GenerateStoriesOutputSchema>;

export async function generateStoriesFromLessonNotes(
  input: GenerateStoriesInput
): Promise<GenerateStoriesOutput> {
  return generateStoriesFromLessonNotesFlow(input);
}

const StoryGenPromptSchema = z.object({
  title: z.string().describe("The title of the generated story."),
  slides: z.array(StorySlideSchema.omit({ imageDataUri: true })).describe(
    "The story, broken into an array of slides, each with a paragraph and an image prompt."
  ),
});

const prompt = ai.definePrompt({
  name: 'generateStoriesFromLessonNotesPrompt',
  input: { schema: GenerateStoriesInputSchema },
  output: { schema: StoryGenPromptSchema },
  prompt: `You are a creative story writer who converts educational lesson notes into engaging, illustrated stories for children, presented as a series of slides.

Your task is to:
1. Create a captivating story based on the provided lesson notes, tailored to the specified age group.
2. Give the story an appropriate title.
3. Divide the story into 3-5 short paragraphs. Each paragraph will be a "slide".
4. For each paragraph (slide), create a simple, one-sentence descriptive image prompt that can be used by an AI image generator to create a textbook-style illustration for that part of the story.

Lesson Notes: {{{lessonNotes}}}
Age Group: {{{ageGroup}}}
`,
});

const generateStoriesFromLessonNotesFlow = ai.defineFlow(
  {
    name: 'generateStoriesFromLessonNotesFlow',
    inputSchema: GenerateStoriesInputSchema,
    outputSchema: GenerateStoriesOutputSchema,
  },
  async input => {
    const { output } = await prompt(input);

    if (!output || !output.slides) {
      throw new Error("Story generation failed: The AI model did not return valid story content.");
    }

    const { title, slides } = output;

    const slidesWithImages = await Promise.all(
      slides.map(async slide => {
        let imageDataUri: string | undefined = undefined;

        try {
          const imageGenPrompt = `A colorful, simple textbook-style illustration for children aged ${input.ageGroup}. The scene: ${slide.imagePrompt}. Bright, clear colors and easy-to-understand style.`;

          console.log('Image Generation Prompt:', imageGenPrompt);

          const result = await ai.generate({
            model: googleAI.model('gemini-2.5-flash-image-preview'),
            prompt: [
                { media: { url: PLACEHOLDER_IMAGE_DATA_URI } },
                { text: imageGenPrompt }
            ],
            config: { responseModalities: ['TEXT', 'IMAGE'] },
          });
          
          console.log('Full AI Generate Result:', JSON.stringify(result, null, 2));

          if (result && result.media && result.media.url) {
            console.log('Image generated successfully:', result.media.url);
            imageDataUri = result.media.url;
          } else {
            console.warn('Image generation returned no media.');
          }
        } catch (e) {
          console.error('Error during image generation:', e);
        }

        return {
          ...slide,
          imageDataUri,
        };
      })
    );

    return {
      title,
      slides: slidesWithImages,
    };
  }
);
