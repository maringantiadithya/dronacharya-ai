
'use server';

/**
 * @fileOverview A lesson notes to story AI agent.
 *
 * - generateStoriesFromLessonNotes - A function that handles the story generation process.
 * - GenerateStoriesInput - The input type for the generateStoriesFromLessonNotes function.
 * - GenerateStoriesOutput - The return type for the generateStoriesFromLessonNotes function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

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

const textGenerationPrompt = ai.definePrompt({
  name: 'generateStoriesTextPrompt',
  input: { schema: GenerateStoriesInputSchema },
  output: { schema: GenerateStoriesOutputSchema.omit({ slides: true }).extend({
    slides: z.array(StorySlideSchema.omit({ imageDataUri: true }))
  }) },
  model: 'googleai/gemini-1.5-flash-latest',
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
    let llmResponse;
    try {
      llmResponse = await textGenerationPrompt(input);
    } catch (error) {
      console.error("Story generation failed:", error);
      // Re-throw a more user-friendly error
      throw new Error("The AI model is currently busy. Please try again in a few moments.");
    }
    
    const { output } = llmResponse;

    if (!output || !output.slides || output.slides.length === 0) {
      throw new Error("Story generation failed: The AI model did not return valid story content.");
    }

    const { title, slides } = output;

    const slidesWithImages = await Promise.all(
      slides.map(async slide => {
        try {
          const imageGenPrompt = `Educational illustration for children, textbook style. Scene: ${slide.imagePrompt}. Style: simple, colorful, child-friendly cartoon, clean lines.`;

          const { media } = await ai.generate({
            model: 'googleai/imagen-4.0-fast-generate-001',
            prompt: imageGenPrompt,
            config: {
              safetySettings: [
                {
                  category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
                  threshold: 'BLOCK_ONLY_HIGH',
                },
                {
                  category: 'HARM_CATEGORY_HATE_SPEECH',
                  threshold: 'BLOCK_ONLY_HIGH',
                },
                {
                  category: 'HARM_CATEGORY_HARASSMENT',
                  threshold: 'BLOCK_ONLY_HIGH',
                },
                {
                  category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
                  threshold: 'BLOCK_ONLY_HIGH',
                },
              ],
            },
          });

          return {
            ...slide,
            imageDataUri: media?.url,
          };
        } catch (e) {
          console.error(`Image generation failed for slide "${slide.paragraph.substring(0, 30)}...":`, e);
          return {
            ...slide,
            imageDataUri: undefined,
          };
        }
      })
    );

    return {
      title,
      slides: slidesWithImages,
    };
  }
);
