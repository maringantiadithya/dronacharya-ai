'use server';
/**
 * @fileOverview An AI agent to translate text.
 *
 * - translateText - A function that takes text and a target language and returns the translation.
 * - TranslateTextInput - The input type for the function.
 * - TranslateTextOutput - The return type for the function.
 */

import { aiCreative } from '@/ai/genkit';
import { z } from 'genkit';

const TranslateTextInputSchema = z.object({
  textToTranslate: z.string().describe('The text content to be translated.'),
  targetLanguage: z.string().describe('The language to translate the text into (e.g., "Hindi", "Spanish", "French").'),
});
export type TranslateTextInput = z.infer<typeof TranslateTextInputSchema>;

const TranslateTextOutputSchema = z.object({
  translatedText: z.string().describe('The translated text.'),
});
export type TranslateTextOutput = z.infer<typeof TranslateTextOutputSchema>;

export async function translateText(
  input: TranslateTextInput
): Promise<TranslateTextOutput> {
  return translateTextFlow(input);
}

const prompt = aiCreative.definePrompt({
  name: 'translateTextPrompt',
  input: { schema: TranslateTextInputSchema },
  output: { schema: TranslateTextOutputSchema },
  model: 'googleai/gemini-2.5-flash-preview',
  prompt: `You are an expert multilingual translator.
Your task is to translate the given text into the specified target language accurately.

Text to Translate:
"{{{textToTranslate}}}"

Target Language: {{{targetLanguage}}}

Provide only the translated text as the output.`,
});

const translateTextFlow = aiCreative.defineFlow(
  {
    name: 'translateTextFlow',
    inputSchema: TranslateTextInputSchema,
    outputSchema: TranslateTextOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
