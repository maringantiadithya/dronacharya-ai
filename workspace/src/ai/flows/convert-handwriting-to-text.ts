'use server';
/**
 * @fileOverview A handwriting to text conversion AI agent.
 *
 * - convertHandwritingToText - A function that handles the handwriting to text conversion process.
 * - ConvertHandwritingToTextInput - The input type for the convertHandwritingToText function.
 * - ConvertHandwritingToTextOutput - The return type for the convertHandwritingToText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConvertHandwritingToTextInputSchema = z.object({
  handwritingImage: z
    .string()
    .describe(
      "An image of handwriting, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ConvertHandwritingToTextInput = z.infer<typeof ConvertHandwritingToTextInputSchema>;

const ConvertHandwritingToTextOutputSchema = z.object({
  text: z.string().describe('The converted text from the handwriting image.'),
});
export type ConvertHandwritingToTextOutput = z.infer<typeof ConvertHandwritingToTextOutputSchema>;

export async function convertHandwritingToText(input: ConvertHandwritingToTextInput): Promise<ConvertHandwritingToTextOutput> {
  return convertHandwritingToTextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'convertHandwritingToTextPrompt',
  input: {schema: ConvertHandwritingToTextInputSchema},
  output: {schema: ConvertHandwritingToTextOutputSchema},
  model: 'googleai/gemini-2.5-flash-preview',
  prompt: `You are a highly advanced Optical Character Recognition (OCR) expert, specializing in transcribing handwritten text from images, particularly from whiteboards.

Your task is to analyze the provided image and accurately convert all legible handwriting into plain text.

**Instructions:**
1.  **Prioritize Accuracy:** Transcribe the text as precisely as possible. Pay close attention to spelling, punctuation, and structure.
2.  **Handle Imperfections:** Whiteboard images may have glare, shadows, partial erasing, or messy handwriting. Do your best to interpret the text despite these issues.
3.  **Recognize Equations:** Be adept at identifying and correctly formatting mathematical equations, symbols, and scientific notation (e.g., x², H₂O).
4.  **No Text Scenario:** If the image contains no discernible handwritten text, return an empty string for the 'text' field. Do not describe the image.

Analyze the image and provide the transcribed text.

Handwriting Image:
{{media url=handwritingImage}}

Transcribed Text:`,
});

const convertHandwritingToTextFlow = ai.defineFlow(
  {
    name: 'convertHandwritingToTextFlow',
    inputSchema: ConvertHandwritingToTextInputSchema,
    outputSchema: ConvertHandwritingToTextOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    // If the model fails to return a structured output, return a default empty response.
    return output || { text: '' };
  }
);
