'use server';
/**
 * @fileOverview An AI agent to generate a quiz from lesson context.
 *
 * - generateQuizFromContext - A function that handles the quiz generation process.
 * - GenerateQuizFromContextInput - The input type for the function.
 * - GenerateQuizFromContextOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateQuizFromContextInputSchema = z.object({
  lessonContext: z
    .string()
    .describe('The context or topic of the lesson from the whiteboard.'),
});
export type GenerateQuizFromContextInput = z.infer<typeof GenerateQuizFromContextInputSchema>;

const QuizQuestionSchema = z.object({
  questionText: z.string().describe('The text of the quiz question.'),
  options: z.array(z.string()).describe('A list of 4 possible answers.'),
  correctAnswer: z.string().describe('The correct answer from the options.'),
});

const GenerateQuizFromContextOutputSchema = z.object({
  quiz: z.object({
    title: z.string().describe('A suitable title for the quiz based on the lesson context.'),
    questions: z
      .array(QuizQuestionSchema)
      .min(3)
      .max(3)
      .describe('A list of 3 generated multiple-choice quiz questions.'),
  }),
});
export type GenerateQuizFromContextOutput = z.infer<typeof GenerateQuizFromContextOutputSchema>;

export async function generateQuizFromContext(
  input: GenerateQuizFromContextInput
): Promise<GenerateQuizFromContextOutput> {
  return generateQuizFromContextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateQuizFromContextPrompt',
  input: { schema: GenerateQuizFromContextInputSchema },
  output: { schema: GenerateQuizFromContextOutputSchema },
  model: 'googleai/gemini-2.0-flash',
  prompt: `You are an expert educator creating an engaging quiz to re-engage students who seem bored.
Based on the provided lesson context, generate a fun, 3-question multiple-choice quiz.
The questions should be attention-grabbing and directly related to the core concepts of the lesson.

Lesson Context:
"{{{lessonContext}}}"

Generate the quiz now.
`,
});

const generateQuizFromContextFlow = ai.defineFlow(
  {
    name: 'generateQuizFromContextFlow',
    inputSchema: GenerateQuizFromContextInputSchema,
    outputSchema: GenerateQuizFromContextOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
