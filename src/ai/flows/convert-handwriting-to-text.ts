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
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are an expert at reading handwriting and converting it to text.
You will be provided with an image of handwriting. Your task is to accurately transcribe the handwriting into text.
If there is no readable text, return an empty string for the text field.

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
