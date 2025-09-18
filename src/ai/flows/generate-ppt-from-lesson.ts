
'use server';
/**
 * @fileOverview A lesson to presentation AI agent.
 *
 * - generatePptFromLesson - A function that handles the presentation generation process.
 * - GeneratePptInput - The input type for the function.
 * - GeneratePptOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GeneratePptInputSchema = z.object({
  lessonContext: z
    .string()
    .describe('The context of the lesson to be converted into a presentation.'),
  numSlides: z
    .number()
    .min(1)
    .max(10)
    .describe('The number of slides to generate.'),
  ageGroup: z
    .string()
    .describe('The age group the presentation is tailored to (e.g., 5-7, 8-10, 11-13).'),
});
export type GeneratePptInput = z.infer<typeof GeneratePptInputSchema>;

const SlideSchema = z.object({
  title: z.string().describe('The title of the slide.'),
  content: z.array(z.string()).describe('A list of bullet points for the slide content.'),
  imagePrompt: z.string().describe('A simple, descriptive prompt for an image to illustrate the slide. Should be a single sentence.'),
  imageDataUri: z.string().optional().describe("A data URI of a generated image for the slide. Format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type Slide = z.infer<typeof SlideSchema>;

const GeneratePptOutputSchema = z.object({
  slides: z.array(SlideSchema).describe('An array of generated presentation slides.'),
});
export type GeneratePptOutput = z.infer<typeof GeneratePptOutputSchema>;

export async function generatePptFromLesson(
  input: GeneratePptInput
): Promise<GeneratePptOutput> {
  return generatePptFromLessonFlow(input);
}

const textGenerationPrompt = ai.definePrompt({
  name: 'generatePptTextPrompt',
  input: { schema: GeneratePptInputSchema },
  output: { schema: GeneratePptOutputSchema.pick({ slides: true }).extend({
    slides: z.array(SlideSchema.omit({ imageDataUri: true }))
  }) },
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are a curriculum designer who creates engaging presentations for children.

  Your task is to create a presentation based on the provided lesson context, tailored to the specified age group and number of slides.
  For each slide, you need to provide:
  - A clear and concise title.
  - A list of bullet points (3-5 points) that are easy to understand for the target age group.
  - A simple, descriptive prompt for an image to illustrate the slide.

  Lesson Context: {{{lessonContext}}}
  Number of Slides: {{{numSlides}}}
  Age Group: {{{ageGroup}}}
  `,
});


const generatePptFromLessonFlow = ai.defineFlow(
  {
    name: 'generatePptFromLessonFlow',
    inputSchema: GeneratePptInputSchema,
    outputSchema: GeneratePptOutputSchema,
  },
  async (input) => {
    // 1. Generate the text content for all slides
    const llmResponse = await textGenerationPrompt(input);

    const generatedSlides = llmResponse.output?.slides;
    if (!generatedSlides) {
      throw new Error("Failed to generate slide content.");
    }

    // 2. Generate an image for each slide based on its content
    const finalSlides = await Promise.all(
        generatedSlides.map(async (slide) => {
          try {
            const imageGenPrompt = `Educational illustration for children. Scene: ${slide.imagePrompt}. Style: simple, colorful, child-friendly cartoon.`;
            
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

    return { slides: finalSlides };
  }
);
