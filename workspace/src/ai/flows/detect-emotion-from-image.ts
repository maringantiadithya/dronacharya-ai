
'use server';
/**
 * @fileOverview An AI agent to detect emotion from an image.
 *
 * - detectEmotionFromImage - A function that handles the emotion detection process.
 * - DetectEmotionInput - The input type for the function.
 * - DetectEmotionOutput - The return type for the function.
 */

import { aiCreative } from '@/ai/genkit';
import { z } from 'genkit';

const DetectEmotionInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "An image of a student's face, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectEmotionInput = z.infer<typeof DetectEmotionInputSchema>;

const DetectEmotionOutputSchema = z.object({
  emotion: z
    .enum(['angry', 'disgusted', 'fearful', 'happy', 'neutral', 'sad', 'surprised', 'bored', 'focused', 'tired'])
    .describe('The detected emotion from the image.'),
  confidence: z.number().min(0).max(1).describe("The model's confidence in the prediction."),
});
export type DetectEmotionOutput = z.infer<typeof DetectEmotionOutputSchema>;

export async function detectEmotionFromImage(
  input: DetectEmotionInput
): Promise<DetectEmotionOutput> {
  return detectEmotionFlow(input);
}

const prompt = aiCreative.definePrompt({
  name: 'detectEmotionPrompt',
  input: { schema: DetectEmotionInputSchema },
  output: { schema: DetectEmotionOutputSchema },
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are an expert in analyzing facial expressions to determine a person's emotional state for an educational context.
Analyze the provided image and determine the most likely emotion.
The possible emotions are: angry, disgusted, fearful, happy, neutral, sad, surprised, bored, focused, tired.
Prioritize educational context: a student looking away might be 'bored', a student looking intently at the screen is 'focused'.

Image to analyze:
{{media url=imageDataUri}}
`,
});

const detectEmotionFlow = aiCreative.defineFlow(
  {
    name: 'detectEmotionFlow',
    inputSchema: DetectEmotionInputSchema,
    outputSchema: DetectEmotionOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
