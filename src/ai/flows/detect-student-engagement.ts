'use server';
/**
 * @fileOverview An AI agent to detect student engagement from an image.
 *
 * - detectStudentEngagement - A function that handles the student engagement detection process.
 * - DetectStudentEngagementInput - The input type for the detectStudentEngagement function.
 * - DetectStudentEngagementOutput - The return type for the detectStudentEngagement function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectStudentEngagementInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "An image of a student, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectStudentEngagementInput = z.infer<typeof DetectStudentEngagementInputSchema>;

const DetectStudentEngagementOutputSchema = z.object({
  engagement: z
    .enum(['Active', 'Bored', 'Playing', 'Not Engaged'])
    .describe('The detected engagement level of the student.'),
  reason: z
    .string()
    .describe('A brief explanation for the detected engagement status.'),
});
export type DetectStudentEngagementOutput = z.infer<typeof DetectStudentEngagementOutputSchema>;

export async function detectStudentEngagement(input: DetectStudentEngagementInput): Promise<DetectStudentEngagementOutput> {
  return detectStudentEngagementFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectStudentEngagementPrompt',
  input: {schema: DetectStudentEngagementInputSchema},
  output: {schema: DetectStudentEngagementOutputSchema},
  prompt: `You are an expert in analyzing student behavior and engagement from images.
You will be provided with an image of a student. Your task is to determine their engagement level and provide a reason for your classification.

The possible engagement levels are:
- 'Active': The student appears focused, looking at the screen, and participating. Reason should be "Student appears to be focused and engaged."
- 'Bored': The student appears distracted, looking away, yawning, or resting their head on their hand. Reason should describe the specific behavior (e.g., "Student is looking away from the screen.").
- 'Playing': The student seems to be playing with something, laughing, or not paying attention to the lesson. Reason should be "Student appears to be playing or laughing."
- 'Not Engaged': The student is not visible or their face is not clear. Reason should be "Student's face is not fully visible." or "No student is visible in the frame."

Analyze the image and classify the student's engagement into one of these categories, providing a concise reason.

Image:
{{media url=imageDataUri}}
`,
});

const detectStudentEngagementFlow = ai.defineFlow(
  {
    name: 'detectStudentEngagementFlow',
    inputSchema: DetectStudentEngagementInputSchema,
    outputSchema: DetectStudentEngagementOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
