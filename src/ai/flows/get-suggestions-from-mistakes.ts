'use server';
/**
 * @fileOverview This file defines a Genkit flow for providing automated suggestions
 * based on mistakes identified on an interactive whiteboard.
 *
 * - getSuggestionsFromMistakes - A function that takes whiteboard content and identified
 *   mistakes as input, and returns a list of suggestions.
 * - GetSuggestionsFromMistakesInput - The input type for the getSuggestionsFromMistakes function.
 * - GetSuggestionsFromMistakesOutput - The return type for the getSuggestionsFromMistakes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetSuggestionsFromMistakesInputSchema = z.object({
  whiteboardContent: z.string().describe('The content of the interactive whiteboard.'),
  identifiedMistakes: z.string().describe('A description of the mistakes identified on the whiteboard.'),
});
export type GetSuggestionsFromMistakesInput = z.infer<typeof GetSuggestionsFromMistakesInputSchema>;

const GetSuggestionsFromMistakesOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('A list of suggestions to correct the identified mistakes.'),
});
export type GetSuggestionsFromMistakesOutput = z.infer<typeof GetSuggestionsFromMistakesOutputSchema>;

export async function getSuggestionsFromMistakes(input: GetSuggestionsFromMistakesInput): Promise<GetSuggestionsFromMistakesOutput> {
  return getSuggestionsFromMistakesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getSuggestionsFromMistakesPrompt',
  input: {schema: GetSuggestionsFromMistakesInputSchema},
  output: {schema: GetSuggestionsFromMistakesOutputSchema},
  prompt: `You are an AI assistant designed to provide helpful suggestions to students based on mistakes identified on their interactive whiteboard.

  Whiteboard Content: {{{whiteboardContent}}}
  Identified Mistakes: {{{identifiedMistakes}}}

  Based on the whiteboard content and the identified mistakes, generate a list of suggestions that can help the student learn from their errors and improve their understanding.
  The suggestions should be clear, concise, and actionable.  Format them as a numbered list.
  Ensure the suggestions are tailored to the specific mistakes identified.
  Return the suggestions as a JSON array of strings.
  `,
});

const getSuggestionsFromMistakesFlow = ai.defineFlow(
  {
    name: 'getSuggestionsFromMistakesFlow',
    inputSchema: GetSuggestionsFromMistakesInputSchema,
    outputSchema: GetSuggestionsFromMistakesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
