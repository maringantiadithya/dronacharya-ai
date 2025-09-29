'use server';
/**
 * @fileOverview An AI agent to generate a daily English task.
 *
 * - generateDailyEnglishTask - A function that handles the task generation process.
 * - GenerateDailyEnglishTaskInput - The input type for the function.
 * - GenerateDailyEnglishTaskOutput - The return type for the function.
 */

import { aiCreative } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateDailyEnglishTaskInputSchema = z.object({
  level: z.number().min(1).max(100).describe('The current difficulty level for the student (1-100).'),
});
export type GenerateDailyEnglishTaskInput = z.infer<typeof GenerateDailyEnglishTaskInputSchema>;

const GenerateDailyEnglishTaskOutputSchema = z.object({
  taskType: z.enum(['word', 'sentence']).describe('The type of task: either a single word or a full sentence.'),
  content: z.string().describe('The English word or sentence for the student to practice.'),
  pronunciationTip: z.string().describe('A helpful tip on how to pronounce the word or a key part of the sentence correctly.'),
});
export type GenerateDailyEnglishTaskOutput = z.infer<typeof GenerateDailyEnglishTaskOutputSchema>;

export async function generateDailyEnglishTask(
  input: GenerateDailyEnglishTaskInput
): Promise<GenerateDailyEnglishTaskOutput> {
  return generateDailyEnglishTaskFlow(input);
}

const prompt = aiCreative.definePrompt({
  name: 'generateDailyEnglishTaskPrompt',
  input: { schema: GenerateDailyEnglishTaskInputSchema },
  output: { schema: GenerateDailyEnglishTaskOutputSchema },
  model: 'googleai/gemini-2.5-flash-preview',
  prompt: `You are an English language teacher creating a daily vocabulary and pronunciation exercise.
Your task is to generate an English word or sentence for a student to practice. The difficulty should be based on the provided level.

- Level 1-10: Start with simple, common CVC (consonant-vowel-consonant) words.
- Level 11-30: Introduce longer words and very simple sentences (e.g., "The sun is bright.").
- Level 31-60: Use more complex sentences with varied vocabulary.
- Level 61-100: Introduce idiomatic expressions, challenging vocabulary, and complex sentence structures.

For the given level, create a task. It should be a single word for lower levels and a sentence for higher levels.
Also, provide a concise and easy-to-understand "pronunciation tip" focusing on a key sound or aspect of the word/sentence.

Current Level: {{{level}}}

Generate the task now.`,
});

const generateDailyEnglishTaskFlow = aiCreative.defineFlow(
  {
    name: 'generateDailyEnglishTaskFlow',
    inputSchema: GenerateDailyEnglishTaskInputSchema,
    outputSchema: GenerateDailyEnglishTaskOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error("Failed to generate the daily English task.");
    }
    return output;
  }
);
