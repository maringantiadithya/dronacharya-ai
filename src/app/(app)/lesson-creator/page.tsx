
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { generateLessonFromTopic, type GenerateLessonOutput } from '@/ai/flows/generate-lesson-from-topic';
import { Sparkles, FileText, PlusSquare, BookOpen, Save } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Badge } from '@/components/ui/badge';
import { lessons as defaultLessons, type Lesson } from '@/lib/lessons-data';

const formSchema = z.object({
  topic: z.string().min(3, 'Please enter a topic with at least 3 characters.'),
  subject: z.string().nonempty('Please select a subject.'),
  ageGroup: z.string().nonempty('Please select an age group.'),
  numSlides: z.coerce
    .number({ invalid_type_error: 'Please enter a valid number.' })
    .min(2, 'Please generate at least 2 slides.')
    .max(8, 'You can generate a maximum of 8 slides.'),
});

type FormValues = z.infer<typeof formSchema>;

export default function LessonCreatorPage() {
  const [result, setResult] = useState<GenerateLessonOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: '',
      subject: 'Science',
      ageGroup: '8-10',
      numSlides: 4,
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setResult(null);
    try {
      const lessonResult = await generateLessonFromTopic(data);
      setResult(lessonResult);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate the lesson. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveLesson = () => {
    if (!result) return;
    
    // In a real app, this would save to a database.
    // For this demo, we'll save it to localStorage.
    const newLesson: Lesson = {
        title: result.title,
        slug: result.title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, ''),
        description: result.description,
        subject: form.getValues('subject'),
        tags: result.tags,
        imageUrl: result.slides[0]?.imageDataUri || 'https://picsum.photos/800/450',
        imageAiHint: result.slides[0]?.imagePrompt || 'lesson',
        slides: result.slides.map(slide => ({
            title: slide.title,
            content: slide.content,
            imageUrl: slide.imageDataUri || 'https://picsum.photos/600/400',
            imageAiHint: slide.imagePrompt || 'lesson slide'
        }))
    };
    
    const existingLessons = JSON.parse(localStorage.getItem('customLessons') || '[]');
    existingLessons.push(newLesson);
    localStorage.setItem('customLessons', JSON.stringify(existingLessons));
    
    toast({
        title: "Lesson Saved!",
        description: `"${newLesson.title}" has been added to your lessons.`
    })
  };

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">AI Lesson Creator</h1>
        <p className="text-muted-foreground">Generate complete, visually-rich lessons on any topic.</p>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardHeader>
                  <CardTitle>Lesson Topic</CardTitle>
                  <CardDescription>
                    Describe the lesson you want to create.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="topic"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Topic</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., The Water Cycle" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subject</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a subject" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Science">Science</SelectItem>
                            <SelectItem value="Mathematics">Mathematics</SelectItem>
                            <SelectItem value="History">History</SelectItem>
                            <SelectItem value="Geography">Geography</SelectItem>
                            <SelectItem value="Arts">Arts</SelectItem>
                          </SelectContent>
                        </Select>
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
                            <FormLabel>Slides</FormLabel>
                            <FormControl>
                              <Input type="number" min="2" max="8" {...field} onChange={event => field.onChange(+event.target.value)} />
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
                    {isLoading ? 'Generating Lesson...' : 'Generate Lesson'}
                  </Button>
                </CardFooter>
              </form>
            </Form>
          </Card>
        </div>

        <div className="lg:col-span-3 sticky top-20 self-start">
          <Card className="min-h-[60vh]">
            <CardHeader>
              <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>Generated Lesson Preview</CardTitle>
                    <CardDescription>
                      Review the lesson generated by the AI.
                    </CardDescription>
                  </div>
                   {result && (
                     <Button variant="outline" size="sm" onClick={handleSaveLesson}>
                        <Save className="mr-2 h-4 w-4" />
                        Save Lesson
                    </Button>
                  )}
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex flex-col items-center justify-center h-[40vh]">
                  <Sparkles className="h-10 w-10 animate-pulse text-primary" />
                  <p className="mt-4 text-muted-foreground">Creating your lesson...</p>
                  <p className="text-sm text-muted-foreground">(This may take a moment)</p>
                </div>
              ) : result ? (
                <div className="space-y-4">
                    <div className="p-4 border rounded-lg bg-muted/50">
                        <h2 className="text-xl font-bold font-headline text-primary">{result.title}</h2>
                        <p className="text-sm text-muted-foreground mt-1">{result.description}</p>
                        <div className="flex flex-wrap gap-2 mt-3">
                            {result.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                        </div>
                    </div>
                    <Carousel className="w-full">
                    <CarouselContent>
                        {result.slides.map((slide, index) => (
                        <CarouselItem key={index}>
                            <div className="p-1">
                            <Card className="h-[45vh] flex flex-col overflow-hidden">
                                <CardHeader>
                                    <CardTitle className="text-lg font-headline">
                                        {index + 1}. {slide.title}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                                    <div className="relative w-full h-full min-h-[150px] bg-muted rounded-lg overflow-hidden">
                                        {slide.imageDataUri ? (
                                            <Image 
                                                src={slide.imageDataUri} 
                                                alt={slide.title} 
                                                fill
                                                className="object-contain p-2"
                                                data-ai-hint={slide.imagePrompt}
                                            />
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-muted-foreground">
                                                <p>No image generated</p>
                                            </div>
                                        )}
                                    </div>
                                    <div className="h-full text-sm text-muted-foreground leading-relaxed">
                                       <p>{slide.content}</p>
                                    </div>
                                </CardContent>
                            </Card>
                            </div>
                        </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious className="-left-4" />
                    <CarouselNext className="-right-4" />
                    </Carousel>
                </div>
              ) : (
                <div className="flex h-[40vh] flex-col items-center justify-center text-center text-muted-foreground">
                  <BookOpen className='size-12 mb-4' />
                  <p className="font-semibold">Your generated lesson will appear here.</p>
                  <p className="text-sm">Fill out the form and click "Generate" to start.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
