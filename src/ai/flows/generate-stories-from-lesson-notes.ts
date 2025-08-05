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
});
export type GenerateStoriesOutput = z.infer<typeof GenerateStoriesOutputSchema>;

export async function generateStoriesFromLessonNotes(input: GenerateStoriesInput): Promise<GenerateStoriesOutput> {
  return generateStoriesFromLessonNotesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateStoriesFromLessonNotesPrompt',
  input: {schema: GenerateStoriesInputSchema},
  output: {schema: GenerateStoriesOutputSchema},
  prompt: `You are a story writer who specializes in converting lesson notes into engaging stories for children.

  Your task is to create a story based on the provided lesson notes, tailored to the specified age group.

  Lesson Notes: {{{lessonNotes}}}
  Age Group: {{{ageGroup}}}

  Story:`,
});

const generateStoriesFromLessonNotesFlow = ai.defineFlow(
  {
    name: 'generateStoriesFromLessonNotesFlow',
    inputSchema: GenerateStoriesInputSchema,
    outputSchema: GenerateStoriesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
