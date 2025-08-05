'use server';

/**
 * @fileOverview This file contains a Genkit flow for recommending fixes to code errors.
 *
 * - recommendFixes - A function that takes code with errors and returns recommended fixes.
 * - RecommendFixesInput - The input type for the recommendFixes function.
 * - RecommendFixesOutput - The return type for the recommendFixes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendFixesInputSchema = z.object({
  code: z.string().describe('The code to be analyzed for errors.'),
  language: z.string().describe('The programming language of the code.'),
});
export type RecommendFixesInput = z.infer<typeof RecommendFixesInputSchema>;

const RecommendFixesOutputSchema = z.object({
  fixes: z
    .array(z.string())
    .describe('An array of recommended fixes for the code errors.'),
});
export type RecommendFixesOutput = z.infer<typeof RecommendFixesOutputSchema>;

export async function recommendFixes(input: RecommendFixesInput): Promise<RecommendFixesOutput> {
  return recommendFixesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendFixesPrompt',
  input: {schema: RecommendFixesInputSchema},
  output: {schema: RecommendFixesOutputSchema},
  prompt: `You are an AI code assistant. You will receive code and a programming language. You will respond with an array of recommended fixes for errors in the code. If there are no errors, return an empty array.

Code:
\`\`\`{{{language}}}
{{{code}}}
\`\`\`
`,
});

const recommendFixesFlow = ai.defineFlow(
  {
    name: 'recommendFixesFlow',
    inputSchema: RecommendFixesInputSchema,
    outputSchema: RecommendFixesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
