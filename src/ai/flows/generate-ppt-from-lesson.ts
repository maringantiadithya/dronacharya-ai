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
});

const GeneratePptOutputSchema = z.object({
  slides: z.array(SlideSchema).describe('An array of generated presentation slides.'),
});
export type GeneratePptOutput = z.infer<typeof GeneratePptOutputSchema>;

export async function generatePptFromLesson(
  input: GeneratePptInput
): Promise<GeneratePptOutput> {
  return generatePptFromLessonFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePptFromLessonPrompt',
  input: { schema: GeneratePptInputSchema },
  output: { schema: GeneratePptOutputSchema },
  prompt: `You are a curriculum designer who creates engaging presentations for children.

  Your task is to create a presentation based on the provided lesson context, tailored to the specified age group and number of slides.
  For each slide, you need to provide:
  - A clear and concise title.
  - A list of bullet points (3-5 points) that are easy to understand for the target age group.
  - A simple, one-sentence descriptive prompt that can be used to generate an illustration for the slide.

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
    const { output } = await prompt(input);
    return output!;
  }
);
