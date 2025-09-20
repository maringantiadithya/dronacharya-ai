
'use server';

/**
 * @fileOverview An AI agent to generate personality development stories.
 *
 * - generatePersonalityDevStory - A function that handles the story generation process.
 * - GeneratePersonalityDevStoryInput - The input type for the function.
 * - GeneratePersonalityDevStoryOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GeneratePersonalityDevStoryInputSchema = z.object({
  topic: z
    .string()
    .describe('The personality trait or topic for the story (e.g., Honesty, Kindness).'),
  ageGroup: z
    .string()
    .describe('The age group the story is tailored to (e.g., 5-7, 8-10, 11-13).'),
});
export type GeneratePersonalityDevStoryInput = z.infer<typeof GeneratePersonalityDevStoryInputSchema>;

const StorySlideSchema = z.object({
  paragraph: z.string().describe("A paragraph of the story."),
  imagePrompt: z.string().describe("A simple, descriptive prompt for an image to illustrate this specific paragraph."),
  imageDataUri: z.string().optional().describe("The data URI of the generated image for this slide."),
});

const GeneratePersonalityDevStoryOutputSchema = z.object({
  title: z.string().describe("The title of the generated story."),
  moral: z.string().describe("The moral or key lesson of the story."),
  slides: z.array(StorySlideSchema).describe('An array of generated story slides, each with a paragraph and an image.'),
});
export type GeneratePersonalityDevStoryOutput = z.infer<typeof GeneratePersonalityDevStoryOutputSchema>;

export async function generatePersonalityDevStory(
  input: GeneratePersonalityDevStoryInput
): Promise<GeneratePersonalityDevStoryOutput> {
  return generatePersonalityDevStoryFlow(input);
}

const textGenerationPrompt = ai.definePrompt({
  name: 'generatePersonalityDevStoryTextPrompt',
  input: { schema: GeneratePersonalityDevStoryInputSchema },
  output: { schema: GeneratePersonalityDevStoryOutputSchema.omit({ slides: true }).extend({
    slides: z.array(StorySlideSchema.omit({ imageDataUri: true }))
  }) },
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are a skilled storyteller who creates short, impactful stories for children that teach important life values and personality traits.

Your task is to:
1.  Create a captivating story based on the provided personality trait, tailored to the specified age group.
2.  Give the story an appropriate title.
3.  Divide the story into 2-3 short paragraphs. Each paragraph will be a "slide".
4.  For each paragraph (slide), create a simple, one-sentence descriptive image prompt for an AI image generator.
5.  Conclude with a clear and concise "moral" of the story that summarizes the lesson learned.

Personality Trait: {{{topic}}}
Age Group: {{{ageGroup}}}
`,
});

const generatePersonalityDevStoryFlow = ai.defineFlow(
  {
    name: 'generatePersonalityDevStoryFlow',
    inputSchema: GeneratePersonalityDevStoryInputSchema,
    outputSchema: GeneratePersonalityDevStoryOutputSchema,
  },
  async input => {
    const { output } = await textGenerationPrompt(input);

    if (!output || !output.slides || output.slides.length === 0) {
      throw new Error("Story generation failed: The AI model did not return valid story content.");
    }

    const { title, moral, slides } = output;

    const slidesWithImages = await Promise.all(
        slides.map(async (slide) => {
          try {
            const imageGenPrompt = `Moral storybook illustration for children. Scene: ${slide.imagePrompt}. Style: simple, colorful, child-friendly cartoon, clean lines.`;
            
            const { media } = await ai.generate({
              model: 'googleai/gemini-2.5-flash-image-preview',
              prompt: [{text: imageGenPrompt}],
              config: {
                responseModalities: ['IMAGE', 'TEXT'],
              },
            });
            
            return {
              ...slide,
              imageDataUri: media?.url,
            };
          } catch (e) {
            console.error(`Image generation failed for slide:`, e);
            return {
              ...slide,
              imageDataUri: undefined,
            };
          }
        })
      );

    return {
      title,
      moral,
      slides: slidesWithImages,
    };
  }
);
