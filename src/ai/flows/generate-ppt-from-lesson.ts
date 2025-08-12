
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
  imageSource: z.enum(['ai', 'web']).describe("The source for the slide images: 'ai' for generated or 'web' for searched."),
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


const searchWebForImage = ai.defineTool(
  {
    name: 'searchWebForImage',
    description: 'Searches the web for a real image based on a query and returns a URL.',
    inputSchema: z.object({
      query: z.string().describe('The search query for the image.'),
    }),
    outputSchema: z.object({
        imageUrl: z.string().url().describe('The URL of the found image.'),
    }),
  },
  async ({ query }) => {
    // In a real application, this would call a web search API (e.g., Google Custom Search, Bing).
    // For this example, we'll return a placeholder image that reflects the query.
    console.log(`Searching web for: ${query}`);
    return {
      imageUrl: `https://placehold.co/600x400.png?text=web-search-result`,
    };
  }
);


const prompt = ai.definePrompt({
  name: 'generatePptFromLessonPrompt',
  input: { schema: GeneratePptInputSchema },
  // We only need the text part from the first LLM call
  output: { schema: GeneratePptOutputSchema.pick({ slides: true }).extend({
    slides: z.array(SlideSchema.omit({ imageDataUri: true }))
  }) },
  tools: [searchWebForImage],
  prompt: `You are a curriculum designer who creates engaging presentations for children.

  Your task is to create a presentation based on the provided lesson context, tailored to the specified age group and number of slides.
  For each slide, you need to provide:
  - A clear and concise title.
  - A list of bullet points (3-5 points) that are easy to understand for the target age group.
  - A simple, one-sentence descriptive prompt that can be used to generate an illustration for the slide.

  Lesson Context: {{{lessonContext}}}
  Number of Slides: {{{numSlides}}}
  Age Group: {{{ageGroup}}}

  Image Source Preference: {{{imageSource}}}
  - If the user prefers 'ai' images, you will just provide the 'imagePrompt' for each slide.
  - If the user prefers 'web' images, you MUST use the 'searchWebForImage' tool to find a suitable real-world image for EACH slide and pass the 'imagePrompt' as the query.
  `,
});

const generatePptFromLessonFlow = ai.defineFlow(
  {
    name: 'generatePptFromLessonFlow',
    inputSchema: GeneratePptInputSchema,
    outputSchema: GeneratePptOutputSchema,
  },
  async (input) => {
    // 1. Generate the text content and image prompts for all slides
    const llmResponse = await prompt(input);

    const generatedSlides = llmResponse.output?.slides;
    if (!generatedSlides) {
      throw new Error("Failed to generate slide content.");
    }

    let finalSlides: Slide[] = generatedSlides.map(s => ({...s})); // Make a mutable copy

    if (input.imageSource === 'web') {
      const references = llmResponse.references || [];
      const toolCalls = references
        .filter(ref => ref.toolRequest?.name === 'searchWebForImage')
        .map(ref => ref.toolRequest!);

      if (toolCalls.length > 0) {
        toolCalls.forEach(call => {
          // Find the corresponding tool response using the correlationId
          const toolResponse = references.find(ref => ref.toolRequest?.correlationId === call.correlationId)?.toolResponse;
          
          if (toolResponse?.output) {
            // Find the matching slide in our array
            const slideIndex = finalSlides.findIndex(slide => slide.imagePrompt === call.input.query);
            if (slideIndex !== -1) {
              finalSlides[slideIndex].imageDataUri = (toolResponse.output as any).imageUrl;
            }
          }
        });
      }
      // Set a fallback for any slides that didn't get an image
      finalSlides.forEach(slide => {
        if (!slide.imageDataUri) {
          slide.imageDataUri = `https://placehold.co/600x400.png?text=not-found`;
        }
      });
    } else {
      // AI Image Generation Path
      finalSlides = await Promise.all(
        generatedSlides.map(async (slide) => {
          try {
            const result = await ai.generate({
              model: 'googleai/gemini-2.0-flash-preview-image-generation',
              prompt: slide.imagePrompt,
              config: {
                responseModalities: ['TEXT', 'IMAGE'],
              },
            });
            return {
              ...slide,
              imageDataUri: result.media.url,
            };
          } catch (e) {
            console.error(`Image generation failed for prompt: "${slide.imagePrompt}"`, e);
            // Return the slide without an image if generation fails
            return {
              ...slide,
              imageDataUri: undefined,
            };
          }
        })
      );
    }
    
    return { slides: finalSlides };
  }
);
