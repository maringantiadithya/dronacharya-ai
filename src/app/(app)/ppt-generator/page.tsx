
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { generatePptFromLesson, type GeneratePptOutput } from '@/ai/flows/generate-ppt-from-lesson';
import { Presentation, Sparkles, Loader2, Upload, FileText } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Separator } from '@/components/ui/separator';

const formSchema = z.object({
  lessonContext: z.string().min(20, 'Please enter at least 20 characters for the lesson context.'),
  numSlides: z.coerce
    .number({ invalid_type_error: 'Please enter a valid number.' })
    .min(1, 'Please enter at least 1 slide.')
    .max(10, 'You can generate a maximum of 10 slides.'),
  ageGroup: z.string().nonempty('Please select an age group.'),
});

type FormValues = z.infer<typeof formSchema>;

export default function PptGeneratorPage() {
  const [result, setResult] = useState<GeneratePptOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      lessonContext: '',
      numSlides: 5,
      ageGroup: '8-10',
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setResult(null);
    try {
      const pptResult = await generatePptFromLesson(data);
      setResult(pptResult);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate the presentation. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">PPT Generator</h1>
        <p className="text-muted-foreground">Turn your lesson context into an engaging presentation.</p>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardHeader>
                  <CardTitle>Lesson Details</CardTitle>
                  <CardDescription>
                    Provide the lesson context and target audience for your presentation.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="lessonContext"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lesson Context</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="e.g., The water cycle, including evaporation, condensation, and precipitation..."
                            className="min-h-[150px] resize-y"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                     <FormField
                        control={form.control}
                        name="numSlides"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Number of Slides</FormLabel>
                            <FormControl>
                              <Input type="number" min="1" max="10" {...field} onChange={event => field.onChange(+event.target.value)} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                     <FormField
                        control={form.control}
                        name="ageGroup"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Age Group</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select an age group" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="5-7">5-7 years</SelectItem>
                                <SelectItem value="8-10">8-10 years</SelectItem>
                                <SelectItem value="11-13">11-13 years</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" disabled={isLoading} className="w-full">
                    <Sparkles className="mr-2 h-4 w-4" />
                    {isLoading ? 'Generating Presentation...' : 'Generate Presentation'}
                  </Button>
                </CardFooter>
              </form>
            </Form>
          </Card>
        </div>

        <div className="lg:col-span-3 sticky top-20 self-start">
          <Card className="min-h-[60vh]">
            <CardHeader>
              <CardTitle>Generated Presentation</CardTitle>
              <CardDescription>
                Review the slides generated by the AI.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex flex-col items-center justify-center h-[40vh]">
                  <Sparkles className="h-10 w-10 animate-pulse text-primary" />
                  <p className="mt-4 text-muted-foreground">Creating your presentation...</p>
                  <p className="text-sm text-muted-foreground">(This may take a moment)</p>
                </div>
              ) : result ? (
                <Carousel className="w-full">
                  <CarouselContent>
                    {result.slides.map((slide, index) => (
                      <CarouselItem key={index}>
                        <div className="p-1">
                          <Card className="h-[50vh] flex flex-col overflow-hidden">
                            <div className="flex-grow p-6 flex flex-col md:flex-row items-center gap-6">
                                <div className="md:w-1/2 w-full h-full relative bg-muted rounded-lg overflow-hidden">
                                    {slide.imageDataUri ? (
                                        <Image 
                                            src={slide.imageDataUri} 
                                            alt={slide.title} 
                                            layout="fill"
                                            objectFit="contain"
                                            className="p-2"
                                            data-ai-hint={slide.imagePrompt}
                                        />
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-muted-foreground">
                                            <p>No image generated</p>
                                        </div>
                                    )}
                                </div>
                                <div className="md:w-1/2 w-full h-full flex flex-col space-y-4">
                                    <div className="bg-primary/10 border-l-4 border-primary p-3 rounded-r-lg">
                                        <h3 className="text-xl font-bold text-primary font-headline">
                                            {index + 1}. {slide.title}
                                        </h3>
                                    </div>
                                    <ul className="list-disc pl-5 space-y-2 text-sm md:text-base text-muted-foreground flex-grow">
                                        {slide.content.map((point, i) => (
                                        <li key={i}>{point}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                          </Card>
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious className="-left-4" />
                  <CarouselNext className="-right-4" />
                </Carousel>
              ) : (
                <div className="flex h-[40vh] flex-col items-center justify-center text-center text-muted-foreground">
                  <FileText className='size-12 mb-4' />
                  <p className="font-semibold">Your generated presentation will appear here.</p>
                  <p className="text-sm">Fill out the form and click "Generate" to start.</p>
                </div>
              )}
            </CardContent>
             {result && (
              <CardFooter className="flex justify-center">
                <Button>
                  <Presentation className="mr-2 h-4 w-4" />
                  Start Presentation
                </Button>
              </CardFooter>
             )}
          </Card>
        </div>
      </div>
    </div>
  );
}
