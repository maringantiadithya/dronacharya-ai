'use server';
/**
 * @fileOverview An AI agent to analyze whiteboard content for mistakes.
 *
 * - analyzeWhiteboardForMistakes - A function that takes whiteboard content and returns corrections.
 * - AnalyzeWhiteboardForMistakesInput - The input type for the function.
 * - AnalyzeWhiteboardForMistakesOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeWhiteboardForMistakesInputSchema = z.object({
  whiteboardContent: z
    .string()
    .describe('The text content from the whiteboard.'),
});
export type AnalyzeWhiteboardForMistakesInput = z.infer<typeof AnalyzeWhiteboardForMistakesInputSchema>;

const MistakeSchema = z.object({
    title: z.string().describe("A short title summarizing the mistake (e.g., 'Spelling Error', 'Calculation Mistake')."),
    error: z.string().describe("The specific mistake identified."),
    correction: z.string().describe("The suggested correction for the mistake."),
    explanation: z.string().describe("A brief explanation of why it was a mistake and why the correction is right.")
});

const AnalyzeWhiteboardForMistakesOutputSchema = z.object({
  mistakes: z
    .array(MistakeSchema)
    .describe('A list of mistakes found, with titles, corrections, and explanations.'),
});
export type AnalyzeWhiteboardForMistakesOutput = z.infer<
  typeof AnalyzeWhiteboardForMistakesOutputSchema
>;

export async function analyzeWhiteboardForMistakes(
  input: AnalyzeWhiteboardForMistakesInput
): Promise<AnalyzeWhiteboardForMistakesOutput> {
  return analyzeWhiteboardForMistakesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeWhiteboardForMistakesPrompt',
  input: { schema: AnalyzeWhiteboardForMistakesInputSchema },
  output: { schema: AnalyzeWhiteboardForMistakesOutputSchema },
  model: 'googleai/gemini-2.5-flash-preview',
  prompt: `You are an expert proofreader and teaching assistant.
You will receive text content from a whiteboard that a teacher has written. Your task is to meticulously analyze it for any errors (e.g., math calculation errors, spelling mistakes, grammatical errors, factual inaccuracies).

If you find mistakes, present each one as a separate item with:
1.  A short, clear title for the mistake.
2.  The identified error.
3.  The suggested correction.
4.  A helpful explanation.

If there are no mistakes, return an empty array for the mistakes field.

Whiteboard Content:
"{{{whiteboardContent}}}"

Analyze the content and provide your findings.`,
});

const analyzeWhiteboardForMistakesFlow = ai.defineFlow(
  {
    name: 'analyzeWhiteboardForMistakesFlow',
    inputSchema: AnalyzeWhiteboardForMistakesInputSchema,
    outputSchema: AnalyzeWhiteboardForMistakesOutputSchema,
  },
  async (input) => {
    if (!input.whiteboardContent.trim()) {
      return { mistakes: [] };
    }
    const { output } = await prompt(input);
    return output!;
  }
);
