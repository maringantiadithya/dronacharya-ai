
'use server';
/**
 * @fileOverview An AI agent to recommend fixes for code.
 *
 * - recommendFixes - A function that takes code and language, and returns recommended fixes.
 * - RecommendFixesInput - The input type for the function.
 * - RecommendFixesOutput - The return type for the function.
 */

import { aiCreative } from '@/ai/genkit';
import { z } from 'genkit';

const RecommendFixesInputSchema = z.object({
  code: z.string().describe('The source code with potential bugs.'),
  language: z.string().describe('The programming language of the code (e.g., "JavaScript", "Python").'),
});
export type RecommendFixesInput = z.infer<typeof RecommendFixesInputSchema>;

const RecommendFixesOutputSchema = z.object({
  fixes: z.array(z.string()).describe('A list of recommended fixes for the provided code.'),
});
export type RecommendFixesOutput = z.infer<typeof RecommendFixesOutputSchema>;

export async function recommendFixes(
  input: RecommendFixesInput
): Promise<RecommendFixesOutput> {
  return recommendFixesFlow(input);
}

const prompt = aiCreative.definePrompt({
  name: 'recommendFixesPrompt',
  input: { schema: RecommendFixesInputSchema },
  output: { schema: RecommendFixesOutputSchema },
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are an expert code debugger.
You will receive a snippet of code in a specific language that may contain errors.
Your task is to analyze the code and provide a list of concrete suggestions to fix the bugs.
Explain each fix clearly and concisely. If there are no bugs, return an empty array for the fixes.

Language: {{{language}}}
Code:
\`\`\`
{{{code}}}
\`\`\`

Analyze the code and provide your recommended fixes.`,
});

const recommendFixesFlow = aiCreative.defineFlow(
  {
    name: 'recommendFixesFlow',
    inputSchema: RecommendFixesInputSchema,
    outputSchema: RecommendFixesOutputSchema,
  },
  async (input) => {
    if (!input.code.trim()) {
      return { fixes: [] };
    }
    const { output } = await prompt(input);
    return output!;
  }
);
