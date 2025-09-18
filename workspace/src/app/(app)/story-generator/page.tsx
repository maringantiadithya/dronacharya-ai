
'use client';

import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Image from 'next/image';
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
import { useToast } from '@/hooks/use-toast';
import { generateStoriesFromLessonNotes, type GenerateStoriesOutput } from '@/ai/flows/generate-stories-from-lesson-notes';
import { generateSpeechFromText } from '@/ai/flows/generate-speech-from-text';
import { generateVideoFromStory } from '@/ai/flows/generate-video-from-story';
import { BookText, Sparkles, Loader2, Volume2, Video } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel';
import * as React from 'react';

const formSchema = z.object({
  lessonNotes: z.string().min(20, 'Please enter at least 20 characters of lesson notes.'),
  ageGroup: z.string().nonempty('Please select an age group.'),
});

type FormValues = z.infer<typeof formSchema>;

export default function StoryGeneratorPage() {
  const [result, setResult] = useState<GenerateStoriesOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isNarrating, setIsNarrating] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [language, setLanguage] = useState('English');
  const [carouselApi, setCarouselApi] = React.useState<CarouselApi>();
  const [currentSlide, setCurrentSlide] = React.useState(0);

  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      lessonNotes: '',
      ageGroup: '8-10',
    },
  });

  React.useEffect(() => {
    if (!carouselApi) {
      return;
    }

    const handleSelect = () => {
      setCurrentSlide(carouselApi.selectedScrollSnap());
      setAudioSrc(null); // Reset audio when slide changes
      setVideoSrc(null); // Reset video when slide changes
    }

    setCurrentSlide(carouselApi.selectedScrollSnap());
    carouselApi.on('select', handleSelect);
    
    return () => {
      carouselApi.off('select', handleSelect);
    }
  }, [carouselApi]);

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setResult(null);
    setAudioSrc(null);
    setVideoSrc(null);
    try {
      const storyResult = await generateStoriesFromLessonNotes(data);
      if (!storyResult || !storyResult.slides) {
        throw new Error("Story generation failed: The AI model did not return valid story content.");
      }
      setResult(storyResult);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: (error as Error).message || 'Failed to generate the story. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNarration = async () => {
    if (!result || !result.slides[currentSlide]) return;

    setIsNarrating(true);
    setAudioSrc(null);

    try {
      const textToNarrate = result.slides[currentSlide].paragraph;
      const { media } = await generateSpeechFromText({
        text: textToNarrate,
        language,
      });
      setAudioSrc(media);
    } catch (error) {
      console.error('Narration failed:', error);
      toast({
        variant: 'destructive',
        title: 'Narration Failed',
        description: 'Could not generate audio for the story.',
      });
    } finally {
      setIsNarrating(false);
    }
  };
  
  const handleVideoGeneration = async () => {
    if (!result || !result.slides[currentSlide]) return;

    setIsGeneratingVideo(true);
    setVideoSrc(null);
    toast({
      title: 'Starting Video Generation',
      description: 'This can take up to a minute. Please wait...',
    });

    try {
      const videoPrompt = result.slides[currentSlide].imagePrompt;
      const { videoDataUri } = await generateVideoFromStory({
        prompt: videoPrompt,
      });
      setVideoSrc(videoDataUri);
      toast({
        title: 'Video Generated!',
        description: 'Your video is ready to play.',
      });
    } catch (error) {
      console.error('Video generation failed:', error);
      toast({
        variant: 'destructive',
        title: 'Video Generation Failed',
        description: 'Could not generate a video for this slide.',
      });
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">Curriculum Repurposing</h1>
        <p className="text-muted-foreground">Turn your lesson notes into engaging stories for different age groups.</p>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle>Lesson Input</CardTitle>
                  <CardDescription>
                    Provide your lesson notes and select the target age group for the story.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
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
                            <SelectItem value="5-7">5-7 years old</SelectItem>
                            <SelectItem value="8-10">8-10 years old</SelectItem>
                            <SelectItem value="11-13">11-13 years old</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lessonNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lesson Notes</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="e.g., Photosynthesis is the process plants use to convert light energy into chemical energy..."
                            className="min-h-[300px] resize-y"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter>
                  <Button type="submit" disabled={isLoading}>
                    <Sparkles className="mr-2 h-4 w-4" />
                    {isLoading ? 'Generating Story...' : 'Generate Story'}
                  </Button>
                </CardFooter>
              </Card>
            </form>
          </Form>
        </div>

        <div className="space-y-4">
          <Card className="sticky top-20">
            <CardHeader>
                <div>
                    <CardTitle>Generated Story</CardTitle>
                    <CardDescription>
                        Here is the story generated from your lesson notes. You can listen or watch a video.
                    </CardDescription>
                </div>
            </CardHeader>
            <CardContent className="min-h-[450px]">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center h-full">
                    <Sparkles className="h-8 w-8 animate-pulse text-primary" />
                     <p className="mt-4 text-muted-foreground">Generating your storybook...</p>
                  </div>
                ) : result ? (
                    <div className='space-y-4'>
                        <h3 className="text-xl font-bold font-headline text-primary text-center">{result.title}</h3>
                        <Carousel className="w-full" setApi={setCarouselApi}>
                            <CarouselContent>
                                {result.slides.map((slide, index) => (
                                <CarouselItem key={index}>
                                    <div className="p-1">
                                        <Card className="h-[350px] flex flex-col overflow-hidden">
                                            <CardContent className="p-4 flex flex-col gap-4 items-center h-full">
                                                <div className="relative w-full flex-grow-[2] bg-muted rounded-lg overflow-hidden">
                                                    {videoSrc && currentSlide === index ? (
                                                        <video key={videoSrc} controls autoPlay className="w-full h-full object-contain">
                                                          <source src={videoSrc} type="video/mp4" />
                                                          Your browser does not support the video tag.
                                                        </video>
                                                    ) : slide.imageDataUri ? (
                                                        <Image 
                                                            src={slide.imageDataUri} 
                                                            alt={slide.imagePrompt} 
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
                                                <div className="flex-grow-[1] text-sm text-muted-foreground leading-relaxed overflow-y-auto">
                                                    <p>{slide.paragraph}</p>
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
                        <div className="flex items-center justify-center gap-2 pt-2">
                             <Select value={language} onValueChange={setLanguage} disabled={isNarrating}>
                                <SelectTrigger className="w-[140px]">
                                    <SelectValue placeholder="Select Language" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="English">English</SelectItem>
                                    <SelectItem value="Hindi">Hindi</SelectItem>
                                    <SelectItem value="Punjabi">Punjabi</SelectItem>
                                    <SelectItem value="Tamil">Tamil</SelectItem>
                                    <SelectItem value="Telugu">Telugu</SelectItem>
                                </SelectContent>
                            </Select>
                            <Button onClick={handleNarration} disabled={isNarrating || isGeneratingVideo}>
                                {isNarrating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Volume2 className="mr-2 h-4 w-4" />}
                                Listen
                            </Button>
                            <Button onClick={handleVideoGeneration} disabled={isGeneratingVideo || isNarrating}>
                                {isGeneratingVideo ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Video className="mr-2 h-4 w-4" />}
                                Generate Video
                            </Button>
                        </div>
                        {audioSrc && (
                            <div className="pt-2">
                                <audio controls autoPlay src={audioSrc} className="w-full">
                                    Your browser does not support the audio element.
                                </audio>
                            </div>
                        )}
                    </div>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
                    <BookText className='size-12 mb-4' />
                    <p className="font-semibold">Your generated story will appear here.</p>
                     <p className="text-sm">Fill out the form to create an illustrated story.</p>
                  </div>
                )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
