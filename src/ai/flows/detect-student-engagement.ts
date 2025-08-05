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
You will be provided with an image of a student. Your task is to determine their engagement level.
The possible engagement levels are:
- 'Active': The student appears focused, looking at the screen, and participating.
- 'Bored': The student appears distracted, looking away, yawning, or resting their head on their hand.
- 'Playing': The student seems to be playing with something, laughing, or not paying attention to the lesson.
- 'Not Engaged': The student is not visible or their face is not clear.

Analyze the image and classify the student's engagement into one of these categories.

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
