
'use server';
/**
 * @fileOverview An AI agent to generate a full lesson with images from a topic.
 *
 * - generateLessonFromTopic - A function that handles the lesson generation process.
 * - GenerateLessonInput - The input type for the function.
 * - GenerateLessonOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'genkit';
import { PLACEHOLDER_IMAGE_DATA_URI } from '@/services/placeholder';

const GenerateLessonInputSchema = z.object({
  topic: z.string().describe('The topic for the lesson.'),
  subject: z.string().describe('The subject of the lesson (e.g., Science, Math).'),
  ageGroup: z.string().describe('The target age group for the lesson (e.g., 5-7, 8-10).'),
  numSlides: z.number().min(2).max(8).describe('The number of slides for the lesson.'),
});
export type GenerateLessonInput = z.infer<typeof GenerateLessonInputSchema>;

const LessonSlideSchema = z.object({
  title: z.string().describe('The title of the slide.'),
  content: z.string().describe('The main text content for the slide.'),
  imagePrompt: z.string().describe('A simple, descriptive prompt for an image to illustrate the slide. Should be a single sentence.'),
  imageDataUri: z.string().optional().describe("A data URI of a generated image for the slide. Format: 'data:<mimetype>;base64,<encoded_data>'."),
});

const GenerateLessonOutputSchema = z.object({
  title: z.string().describe('The overall title for the generated lesson.'),
  description: z.string().describe('A brief description of the lesson.'),
  tags: z.array(z.string()).describe('A list of relevant tags for the lesson.'),
  slides: z.array(LessonSlideSchema).describe('An array of generated lesson slides.'),
});
export type GenerateLessonOutput = z.infer<typeof GenerateLessonOutputSchema>;

export async function generateLessonFromTopic(
  input: GenerateLessonInput
): Promise<GenerateLessonOutput> {
  return generateLessonFromTopicFlow(input);
}

const textGenerationPrompt = ai.definePrompt({
  name: 'generateLessonTextPrompt',
  input: { schema: GenerateLessonInputSchema },
  output: { schema: GenerateLessonOutputSchema.omit({ slides: true }).extend({
    slides: z.array(LessonSlideSchema.omit({ imageDataUri: true }))
  }) },
  prompt: `You are an expert curriculum designer who creates engaging, age-appropriate lessons for students.
Your task is to generate a complete lesson based on a given topic, subject, and age group.
The lesson should include an overall title, a brief description, a few relevant tags, and a series of slides.
For each slide, you must create:
1. A clear, concise title.
2. A paragraph of content that is easy for the target age group to understand.
3. A simple, descriptive image prompt that can be used by an AI image generator to create an illustration for the slide.

Topic: {{{topic}}}
Subject: {{{subject}}}
Age Group: {{{ageGroup}}}
Number of Slides: {{{numSlides}}}

Generate the lesson content now.`,
});

const generateLessonFromTopicFlow = ai.defineFlow(
  {
    name: 'generateLessonFromTopicFlow',
    inputSchema: GenerateLessonInputSchema,
    outputSchema: GenerateLessonOutputSchema,
  },
  async (input) => {
    // 1. Generate the text content and image prompts for all slides
    const llmResponse = await textGenerationPrompt(input);
    const generatedContent = llmResponse.output;

    if (!generatedContent || !generatedContent.slides) {
      throw new Error("Failed to generate lesson content.");
    }

    // 2. Generate an image for each slide using its image prompt
    const slidesWithImages = await Promise.all(
      generatedContent.slides.map(async (slide) => {
        try {
          const imageGenPrompt = `A clean, simple, digital illustration for a children's lesson about "${input.topic}", suitable for ${input.ageGroup} year olds. The scene should be: ${slide.imagePrompt}. The illustration should be vibrant and engaging, with a white background.`;
          
          console.log('Image Generation Prompt:', imageGenPrompt);

          const result = await ai.generate({
            model: googleAI.model('gemini-2.5-flash-image-preview'),
            prompt: [
                { media: { url: PLACEHOLDER_IMAGE_DATA_URI } },
                { text: imageGenPrompt }
            ],
            config: {
              responseModalities: ['TEXT', 'IMAGE'],
            },
          });
          
          console.log('Full AI Generate Result:', JSON.stringify(result, null, 2));

          if (result && result.media && result.media.url) {
            console.log('Image generated successfully:', result.media.url);
            return {
              ...slide,
              imageDataUri: result.media.url,
            };
          } else {
             console.warn('Image generation returned no media.');
             return {
                ...slide,
                imageDataUri: undefined,
             }
          }
        } catch (e) {
          console.error('Error during image generation:', e);
          // Return the slide without an image if generation fails
          return {
            ...slide,
            imageDataUri: undefined,
          };
        }
      })
    );

    return { ...generatedContent, slides: slidesWithImages };
  }
);
