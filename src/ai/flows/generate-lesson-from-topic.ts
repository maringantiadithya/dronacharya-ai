
'use server';
/**
 * @fileOverview An AI agent to generate a full lesson with images from a topic.
 *
 * - generateLessonFromTopic - A function that handles the lesson generation process.
 * - GenerateLessonInput - The input type for the function.
 * - GenerateLessonOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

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
  model: 'googleai/gemini-1.5-flash-latest',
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
          const imageGenPrompt = `Simple, vibrant digital illustration for a children's lesson. Scene: ${slide.imagePrompt}. Style: clean, engaging, white background.`;
          
          const { media } = await ai.generate({
            model: 'googleai/imagen-4.0-fast-generate-001',
            prompt: imageGenPrompt,
            config: {
              safetySettings: [
                {
                  category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
                  threshold: 'BLOCK_ONLY_HIGH',
                },
                {
                  category: 'HARM_CATEGORY_HATE_SPEECH',
                  threshold: 'BLOCK_ONLY_HIGH',
                },
                {
                  category: 'HARM_CATEGORY_HARASSMENT',
                  threshold: 'BLOCK_ONLY_HIGH',
                },
                {
                  category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
                  threshold: 'BLOCK_ONLY_HIGH',
                },
              ],
            },
          });
          
          return {
            ...slide,
            imageDataUri: media?.url,
          };
        } catch (e) {
          console.error(`Image generation failed for slide "${slide.title}":`, e);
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
