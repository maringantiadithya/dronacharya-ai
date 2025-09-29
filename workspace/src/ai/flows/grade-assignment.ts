'use server';
/**
 * @fileOverview An AI agent to grade a student's assignment.
 *
 * - gradeAssignment - A function that takes assignment data and returns a grade and feedback.
 * - GradeAssignmentInput - The input type for the function.
 * - GradeAssignmentOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GradeAssignmentInputSchema = z.object({
  studentName: z.string().describe("The name of the student."),
  studentId: z.string().describe("The ID of the student."),
  assignmentContext: z.string().describe("The context or topic of the assignment."),
  fileDataUri: z.string().describe("The assignment file content as a data URI."),
});
export type GradeAssignmentInput = z.infer<typeof GradeAssignmentInputSchema>;

const MistakeSchema = z.object({
  error: z.string().describe("The specific mistake identified in the assignment."),
  correction: z.string().describe("The suggested correction for the mistake."),
  explanation: z.string().describe("A brief explanation of why it was a mistake and why the correction is right."),
});

const GradeAssignmentOutputSchema = z.object({
  grade: z.string().describe("The overall grade for the assignment, including a letter and percentage (e.g., A- (92%), B+ (88%))."),
  feedback: z.string().describe("General, constructive, and encouraging feedback on the student's work."),
  mistakes: z.array(MistakeSchema).describe("A list of specific mistakes found in the assignment."),
});
export type GradeAssignmentOutput = z.infer<typeof GradeAssignmentOutputSchema>;

export async function gradeAssignment(
  input: GradeAssignmentInput
): Promise<GradeAssignmentOutput> {
  return gradeAssignmentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'gradeAssignmentPrompt',
  input: { schema: GradeAssignmentInputSchema },
  output: { schema: GradeAssignmentOutputSchema },
  model: 'googleai/gemini-2.5-flash-preview',
  prompt: `You are an expert, friendly, and encouraging teaching assistant responsible for grading student assignments.
You will receive the student's submission, along with some context about the assignment.

Your task is to:
1.  Carefully review the submitted work based on the assignment's context.
2.  Provide a fair and accurate grade. The grade must include both a letter grade and a percentile in parentheses, like "B+ (88%)" or "A (95%)".
3.  Write constructive, positive, and encouraging overall feedback. Start by highlighting what the student did well before suggesting areas for improvement.
4.  Identify specific mistakes, provide corrections, and explain the reasoning in a helpful way.

If the submission is empty or unreadable, provide a low grade and appropriate feedback.

Assignment Context: {{{assignmentContext}}}
Student Name: {{{studentName}}}
Student ID: {{{studentId}}}

Submission:
{{media url=fileDataUri}}

Provide your evaluation now.`,
});

const gradeAssignmentFlow = ai.defineFlow(
  {
    name: 'gradeAssignmentFlow',
    inputSchema: GradeAssignmentInputSchema,
    outputSchema: GradeAssignmentOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
