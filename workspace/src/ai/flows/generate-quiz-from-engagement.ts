'use server';
/**
 * @fileOverview A quiz generation AI agent that adapts to student engagement.
 *
 * - generateQuizFromEngagement - A function that handles the quiz generation process.
 * - GenerateQuizInput - The input type for the function.
 * - GenerateQuizOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateQuizInputSchema = z.object({
  lessonContent: z
    .string()
    .describe('The content of the lesson transcribed from the whiteboard.'),
  engagementLevel: z
    .enum(['Active', 'Bored', 'Playing', 'Not Engaged'])
    .describe('The dominant engagement level of the students.'),
});
export type GenerateQuizInput = z.infer<typeof GenerateQuizInputSchema>;

const QuizQuestionSchema = z.object({
  questionText: z.string().describe('The text of the quiz question.'),
  options: z.array(z.string()).describe('A list of possible answers.'),
  correctAnswer: z.string().describe('The correct answer from the options.'),
});

const GenerateQuizOutputSchema = z.object({
  quiz: z.object({
    title: z.string().describe('A suitable title for the quiz.'),
    questions: z
      .array(QuizQuestionSchema)
      .describe('A list of generated quiz questions.'),
  }),
});
export type GenerateQuizOutput = z.infer<typeof GenerateQuizOutputSchema>;

export async function generateQuizFromEngagement(
  input: GenerateQuizInput
): Promise<GenerateQuizOutput> {
  return generateQuizFromEngagementFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateQuizFromEngagementPrompt',
  input: { schema: GenerateQuizInputSchema },
  output: { schema: GenerateQuizOutputSchema },
  model: 'googleai/gemini-2.5-flash-preview',
  prompt: `You are an expert educator who creates quizzes for students.
You will receive the lesson content and the students' dominant engagement level.
Your task is to generate a short, 3-question multiple-choice quiz based on the lesson content.

Adapt the quiz's tone and style based on the engagement level:
- If engagement is 'Bored' or 'Playing', make the questions more fun, engaging, and attention-grabbing. Use a playful tone.
- If engagement is 'Active' or 'Not Engaged', create standard, straightforward questions to review the material.

Lesson Content:
"{{{lessonContent}}}"

Engagement Level: {{{engagementLevel}}}

Generate the quiz questions, options, and identify the correct answer.
`,
});

const generateQuizFromEngagementFlow = ai.defineFlow(
  {
    name: 'generateQuizFromEngagementFlow',
    inputSchema: GenerateQuizInputSchema,
    outputSchema: GenerateQuizOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
