'use server';
/**
 * @fileOverview An AI agent to provide help and suggestions for whiteboard content as flashcards.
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

const HelpStepSchema = z.object({
    title: z.string().describe("The title or header for this step/flashcard."),
    description: z.string().describe("The detailed explanation for this specific step.")
});

const GetWhiteboardHelpOutputSchema = z.object({
  steps: z
    .array(HelpStepSchema)
    .describe('A detailed, step-by-step explanation of the topic, broken down into flashcards.'),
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
Break down the explanation into a series of clear, digestible steps. Each step should have a title and a description, like flashcards.

Whiteboard Content:
"{{{whiteboardContent}}}"

Provide your detailed, step-by-step explanation.`,
});

const getWhiteboardHelpFlow = ai.defineFlow(
  {
    name: 'getWhiteboardHelpFlow',
    inputSchema: GetWhiteboardHelpInputSchema,
    outputSchema: GetWhiteboardHelpOutputSchema,
  },
  async (input) => {
    if (!input.whiteboardContent.trim()) {
      return { steps: [{ title: 'Empty Whiteboard', description: 'The whiteboard is empty. Write something to get help!' }] };
    }
    const { output } = await prompt(input);
    return output!;
  }
);
