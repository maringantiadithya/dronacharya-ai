
'use server';
/**
 * @fileOverview A lesson notes to story AI agent.
 *
 * - generateStoriesFromLessonNotes - A function that handles the story generation process.
 * - GenerateStoriesInput - The input type for the generateStoriesFromLessonNotes function.
 * - GenerateStoriesOutput - The return type for the generateStoriesFromLessonNotes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { generateAudioFromText } from './generate-audio-from-text';

const GenerateStoriesInputSchema = z.object({
  lessonNotes: z
    .string()
    .describe('Lesson notes to be converted into a story.'),
  ageGroup: z
    .string()
    .describe('The age group the story is tailored to (e.g., 5-7, 8-10, 11-13).'),
});
export type GenerateStoriesInput = z.infer<typeof GenerateStoriesInputSchema>;

const GenerateStoriesOutputSchema = z.object({
  story: z.string().describe('The generated story.'),
  imageDataUri: z.string().optional().describe('The data URI of the generated image for the story.'),
  audioDataUri: z.string().optional().describe('The data URI of the generated audio for the story.'),
});
export type GenerateStoriesOutput = z.infer<typeof GenerateStoriesOutputSchema>;

export async function generateStoriesFromLessonNotes(input: GenerateStoriesInput): Promise<GenerateStoriesOutput> {
  return generateStoriesFromLessonNotesFlow(input);
}

const StoryAndImagePromptSchema = z.object({
    story: z.string().describe('The generated story.'),
    imagePrompt: z.string().describe('A simple, descriptive prompt for an image that illustrates the story, suitable for an AI image generator. Should be a single sentence.'),
});

const prompt = ai.definePrompt({
  name: 'generateStoriesFromLessonNotesPrompt',
  input: {schema: GenerateStoriesInputSchema},
  output: {schema: StoryAndImagePromptSchema},
  prompt: `You are a story writer who specializes in converting lesson notes into engaging stories for children.

  Your task is to create a story based on the provided lesson notes, tailored to the specified age group.
  After creating the story, generate a simple, one-sentence descriptive prompt that can be used to create an illustration for the story.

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

    if(!output) {
        throw new Error("Story generation failed: The AI model did not return a valid story and image prompt.");
    }

    const { story, imagePrompt } = output;

    // Run image and audio generation in parallel
    const [imageResult, audioResult] = await Promise.all([
      (async () => {
        try {
          const result = await ai.generate({
            model: 'googleai/gemini-2.0-flash-preview-image-generation',
            prompt: `A vibrant and whimsical children's book illustration of: ${imagePrompt}`,
            config: {
              responseModalities: ['TEXT', 'IMAGE'],
            },
          });
          return result.media.url;
        } catch (e) {
          console.error("Image generation failed", e);
          return null; // Don't block the whole flow if image fails
        }
      })(),
      (async () => {
        try {
          const result = await generateAudioFromText(story);
          return result.audioDataUri;
        } catch (e) {
          console.error("Audio generation failed", e);
          return null; // Don't block the whole flow if audio fails
        }
      })()
    ]);

    return {
        story,
        imageDataUri: imageResult ?? undefined,
        audioDataUri: audioResult ?? undefined,
    };
  }
);
