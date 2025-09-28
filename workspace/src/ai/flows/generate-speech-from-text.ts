
'use server';
/**
 * @fileOverview An AI agent to convert text to speech in multiple languages.
 *
 * - generateSpeechFromText - A function that handles the text-to-speech process.
 * - GenerateSpeechInput - The input type for the function.
 * - GenerateSpeechOutput - The return type for the function.
 */

import { aiCreative } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'genkit';
import wav from 'wav';
import { translateText } from './translate-text';

const GenerateSpeechInputSchema = z.object({
  text: z.string().describe('The text to be converted to speech.'),
  language: z
    .string()
    .describe(
      'The target language for the speech (e.g., English, Hindi, Punjabi).'
    ),
});
export type GenerateSpeechInput = z.infer<typeof GenerateSpeechInputSchema>;

const GenerateSpeechOutputSchema = z.object({
  media: z
    .string()
    .describe(
      "The generated audio as a data URI. Expected format: 'data:audio/wav;base64,<encoded_data>'."
    ),
});
export type GenerateSpeechOutput = z.infer<typeof GenerateSpeechOutputSchema>;

export async function generateSpeechFromText(
  input: GenerateSpeechInput
): Promise<GenerateSpeechOutput> {
  return generateSpeechFromTextFlow(input);
}

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const generateSpeechFromTextFlow = aiCreative.defineFlow(
  {
    name: 'generateSpeechFromTextFlow',
    inputSchema: GenerateSpeechInputSchema,
    outputSchema: GenerateSpeechOutputSchema,
  },
  async ({ text, language }) => {
    let textToNarrate = text;

    // Step 1: Translate the text if the target language is not English.
    if (language.toLowerCase() !== 'english') {
      try {
        const translationResult = await translateText({
          textToTranslate: text,
          targetLanguage: language,
        });
        textToNarrate = translationResult.translatedText;
      } catch (error) {
        console.error(`Translation to ${language} failed:`, error);
        // If translation fails, we can fall back to narrating the original English text.
        // Or throw an error, depending on desired behavior.
      }
    }

    // Step 2: Generate speech from the (potentially translated) text.
    const { media } = await aiCreative.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' }, // A standard, clear voice
          },
        },
      },
      prompt: textToNarrate,
    });

    if (!media) {
      throw new Error('No audio media was generated.');
    }

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );

    const wavBase64 = await toWav(audioBuffer);

    return {
      media: 'data:audio/wav;base64,' + wavBase64,
    };
  }
);
