
'use server';
/**
 * @fileOverview An AI agent to generate a video from a story prompt.
 *
 * - generateVideoFromStory - A function that handles the video generation process.
 * - GenerateVideoFromStoryInput - The input type for the function.
 * - GenerateVideoFromStoryOutput - The return type for the function.
 */

import { aiCreative } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'genkit';
import type { MediaPart } from 'genkit';

const GenerateVideoFromStoryInputSchema = z.object({
  prompt: z.string().describe('A descriptive prompt for the video content.'),
});
export type GenerateVideoFromStoryInput = z.infer<
  typeof GenerateVideoFromStoryInputSchema
>;

const GenerateVideoFromStoryOutputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      "The generated video as a data URI. Expected format: 'data:video/mp4;base64,<encoded_data>'."
    ),
});
export type GenerateVideoFromStoryOutput = z.infer<
  typeof GenerateVideoFromStoryOutputSchema
>;

async function downloadVideoAsDataUri(video: MediaPart): Promise<string> {
  const fetch = (await import('node-fetch')).default;
  // The URL from the Veo API needs the API key appended to it to be downloadable.
  const apiKey = process.env.GEMINI_API_KEY_SECONDARY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_SECONDARY environment variable is not set.');
  }

  const videoDownloadResponse = await fetch(
    `${video.media!.url}&key=${apiKey}`
  );
  if (
    !videoDownloadResponse ||
    videoDownloadResponse.status !== 200 ||
    !videoDownloadResponse.body
  ) {
    throw new Error('Failed to fetch video');
  }

  const buffer = await videoDownloadResponse.buffer();
  const base64 = buffer.toString('base64');
  return `data:video/mp4;base64,${base64}`;
}

const generateVideoFromStoryFlow = aiCreative.defineFlow(
  {
    name: 'generateVideoFromStoryFlow',
    inputSchema: GenerateVideoFromStoryInputSchema,
    outputSchema: GenerateVideoFromStoryOutputSchema,
  },
  async ({ prompt }) => {
    let { operation } = await aiCreative.generate({
      model: googleAI.model('veo-2.0-generate-001'),
      prompt: `Educational animation for children, textbook style. Scene: ${prompt}. Style: simple, colorful, child-friendly cartoon, clean lines.`,
      config: {
        durationSeconds: 5,
        aspectRatio: '16:9',
      },
    });

    if (!operation) {
      throw new Error('Expected the model to return an operation');
    }

    // Poll for completion, waiting 5 seconds between checks.
    while (!operation.done) {
      await new Promise((resolve) => setTimeout(resolve, 5000));
      operation = await aiCreative.checkOperation(operation);
    }

    if (operation.error) {
      throw new Error('failed to generate video: ' + operation.error.message);
    }

    const video = operation.output?.message?.content.find((p) => !!p.media);
    if (!video) {
      throw new Error('Failed to find the generated video in the operation result');
    }
    
    const videoDataUri = await downloadVideoAsDataUri(video);

    return { videoDataUri };
  }
);

export async function generateVideoFromStory(
    input: GenerateVideoFromStoryInput
  ): Promise<GenerateVideoFromStoryOutput> {
    return generateVideoFromStoryFlow(input);
}
