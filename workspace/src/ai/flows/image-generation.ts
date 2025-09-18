
'use server';
/**
 * @fileOverview A dedicated AI flow for generating images for slides.
 * This flow is designed to be robust and handle errors gracefully.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';

/**
 * Generates an image for a slide based on a given prompt.
 * @param imagePrompt The text prompt to generate the image from.
 * @returns A data URI for the generated image, or undefined if generation fails.
 */
export async function generateImageForSlide(
  imagePrompt: string
): Promise<string | undefined> {
  try {
    // A refined prompt for better consistency with the image generation model.
    const finalImagePrompt = `Educational illustration for a children's lesson. Scene: ${imagePrompt}. Style: simple, vibrant, digital art, child-friendly cartoon.`;

    const { output } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-image-preview'),
      prompt: [{ text: finalImagePrompt }],
      config: {
        responseModalities: ['IMAGE', 'TEXT'],
      },
    });
    
    // Correctly access the media URL from the structured response.
    const media = output?.message.content.find(p => p.media)?.media;

    // Check if the media URL exists and is a non-empty string.
    if (media?.url) {
      return media.url;
    } else {
      console.warn(`Image generation returned no media for prompt: "${imagePrompt}"`);
      return undefined;
    }
  } catch (error) {
    // Log the detailed error for debugging purposes but don't crash the entire flow.
    console.error(
      `Image generation failed for prompt "${imagePrompt}":`,
      error
    );
    // Return undefined to indicate failure, allowing the parent flow to continue
    // without an image for this specific slide.
    return undefined;
  }
}
