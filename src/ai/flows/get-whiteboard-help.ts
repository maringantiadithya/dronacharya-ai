'use server';
/**
 * @fileOverview An AI agent to provide help and suggestions for whiteboard content.
 *
 * - getWhiteboardHelp - A function that takes whiteboard content and returns suggestions.
 * - GetWhiteboardHelpInput - The input type for the function.
 * - GetWhiteboardHelpOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GetWhiteboardHelpInputSchema = z.object({
  whiteboardContent: z
    .string()
    .describe('The text content from the whiteboard.'),
});
export type GetWhiteboardHelpInput = z.infer<typeof GetWhiteboardHelpInputSchema>;

const GetWhiteboardHelpOutputSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe('A list of helpful suggestions or corrections.'),
});
export type GetWhiteboardHelpOutput = z.infer<
  typeof GetWhiteboardHelpOutputSchema
>;

export async function getWhiteboardHelp(
  input: GetWhiteboardHelpInput
): Promise<GetWhiteboardHelpOutput> {
  return getWhiteboardHelpFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getWhiteboardHelpPrompt',
  input: { schema: GetWhiteboardHelpInputSchema },
  output: { schema: GetWhiteboardHelpOutputSchema },
  prompt: `You are an expert teaching assistant.
You will receive text content from a whiteboard. Your task is to analyze it for any errors, suggest improvements, or provide helpful explanations.
If there are errors in the content (e.g., math problems, grammar, facts), identify them and provide corrections.
If the content is correct, provide a helpful tip or a next logical step.

Whiteboard Content:
"{{{whiteboardContent}}}"

Provide your response as a list of suggestions.`,
});

const getWhiteboardHelpFlow = ai.defineFlow(
  {
    name: 'getWhiteboardHelpFlow',
    inputSchema: GetWhiteboardHelpInputSchema,
    outputSchema: GetWhiteboardHelpOutputSchema,
  },
  async (input) => {
    if (!input.whiteboardContent.trim()) {
      return { suggestions: ['The whiteboard is empty. Write something to get help!'] };
    }
    const { output } = await prompt(input);
    return output!;
  }
);
