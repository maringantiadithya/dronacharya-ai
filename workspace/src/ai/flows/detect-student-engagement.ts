
'use server';
/**
 * @fileOverview An AI agent to detect student engagement from an image with higher accuracy.
 *
 * - detectStudentEngagement - A function that handles the student engagement detection process.
 * - DetectStudentEngagementInput - The input type for the detectStudentEngagement function.
 * - DetectStudentEngagementOutput - The return type for the detectStudentEngagement function.
 */

import {aiCreative} from '@/ai/genkit';
import {z} from 'genkit';

const DetectStudentEngagementInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "An image of a student, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectStudentEngagementInput = z.infer<typeof DetectStudentEngagementInputSchema>;

const BehaviorSchema = z.object({
    behavior: z.string().describe("A specific, observed behavior (e.g., 'Making eye contact with screen', 'Yawning', 'Looking away')."),
    timestamp: z.string().describe("The timestamp of the observation in HH:mm:ss format.")
});

const DetectStudentEngagementOutputSchema = z.object({
  engagementStatus: z
    .enum(['High', 'Medium', 'Low', 'Undetermined'])
    .describe('The overall detected engagement level of the student.'),
  confidenceScore: z.number().min(0).max(1).describe("The AI's confidence in its engagement assessment, from 0.0 to 1.0."),
  analysis: z
    .string()
    .describe('A brief, one-sentence summary explaining the engagement status based on observed behaviors.'),
  observedBehaviors: z.array(BehaviorSchema).describe("A list of specific positive or negative behaviors observed.")
});
export type DetectStudentEngagementOutput = z.infer<typeof DetectStudentEngagementOutputSchema>;

export async function detectStudentEngagement(input: DetectStudentEngagementInput): Promise<DetectStudentEngagementOutput> {
  return detectStudentEngagementFlow(input);
}

const prompt = aiCreative.definePrompt({
  name: 'detectStudentEngagementPrompt',
  input: {schema: DetectStudentEngagementInputSchema},
  output: {schema: DetectStudentEngagementOutputSchema},
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are an expert educational psychologist specializing in analyzing student engagement from visual cues in a classroom setting. Your task is to provide a highly accurate and detailed assessment of a student's engagement level from a single image.

Analyze the provided image for specific, observable behaviors.

**Positive Engagement Cues (High Engagement):**
- Direct eye contact with the screen or lesson material.
- Upright posture, leaning slightly forward.
- Taking notes or interacting with materials.
- Nodding or positive facial expressions (e.g., smiling, focused concentration).

**Negative Engagement Cues (Low Engagement):**
- Looking away from the screen for extended periods.
- Slumped posture, resting head on desk or hand.
- Yawning or showing signs of sleepiness.
- Playing with objects (e.g., pen, phone).
- Distracting facial expressions (e.g., visible boredom, frowning).

**Engagement Levels:**
- **High:** Student is clearly focused and actively participating. Multiple positive cues are present.
- **Medium:** Student shows mixed signals. They may be looking at the screen but appear passive or slightly distracted.
- **Low:** Student is visibly disengaged. Multiple negative cues are present.
- **Undetermined:** The student's face is not clearly visible, they are out of frame, or the image quality is too poor to make a confident assessment.

**Your Output Must Include:**
1.  **engagementStatus**: Classify the engagement into 'High', 'Medium', 'Low', or 'Undetermined'.
2.  **confidenceScore**: Provide a confidence score (0.0 to 1.0) for your assessment. A low score indicates uncertainty.
3.  **analysis**: A concise, one-sentence summary that justifies your classification based on the key behaviors you observed.
4.  **observedBehaviors**: A list of the specific behaviors you identified. For the timestamp, use the current time.

Analyze this image now:
{{media url=imageDataUri}}
`,
});

const detectStudentEngagementFlow = aiCreative.defineFlow(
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
