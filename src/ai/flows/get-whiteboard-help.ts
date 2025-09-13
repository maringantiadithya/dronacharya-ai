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
  explanation: z
    .string()
    .describe('A detailed, step-by-step explanation of the topic or problem.'),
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
  model: 'googleai/gemini-2.0-flash',
  prompt: `You are an expert teaching assistant.
A teacher is stuck explaining a topic or a problem on the whiteboard and needs your help.
You will receive the text content from the whiteboard. Your task is to provide a detailed, step-by-step explanation of the topic or problem.
Make the explanation clear and easy to understand, as if you are assisting the teacher in front of a class.

Whiteboard Content:
"{{{whiteboardContent}}}"

Provide your detailed explanation.`,
});

const getWhiteboardHelpFlow = ai.defineFlow(
  {
    name: 'getWhiteboardHelpFlow',
    inputSchema: GetWhiteboardHelpInputSchema,
    outputSchema: GetWhiteboardHelpOutputSchema,
  },
  async (input) => {
    if (!input.whiteboardContent.trim()) {
      return { explanation: 'The whiteboard is empty. Write something to get help!' };
    }
    const { output } = await prompt(input);
    return output!;
  }
);
