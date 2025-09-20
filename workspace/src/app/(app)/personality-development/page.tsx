
'use client';

import { useState, useEffect } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { generatePersonalityDevStory, type GeneratePersonalityDevStoryOutput } from '@/ai/flows/generate-personality-dev-story';
import { generateSpeechFromText } from '@/ai/flows/generate-speech-from-text';
import { generateVideoFromStory } from '@/ai/flows/generate-video-from-story';
import { Smile, Sparkles, Loader2, Volume2, Video, CheckCircle, Star } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel';
import * as React from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';

const formSchema = z.object({
  topic: z.string().nonempty('Please select a topic.'),
  ageGroup: z.string().nonempty('Please select an age group.'),
});

type FormValues = z.infer<typeof formSchema>;

const personalityTraits = [
    "Honesty", "Kindness", "Courage", "Patience", "Teamwork", "Respect", "Responsibility"
];

const LEVEL_STORAGE_KEY = 'personalityDevLevel';
const XP_STORAGE_KEY = 'personalityDevXP';
const XP_PER_STORY = 25;
const XP_FOR_NEXT_LEVEL = 100;


export default function PersonalityDevelopmentPage() {
  const [result, setResult] = useState<GeneratePersonalityDevStoryOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isNarrating, setIsNarrating] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [language, setLanguage] = useState('English');
  const [carouselApi, setCarouselApi] = React.useState<CarouselApi>();
  const [currentSlide, setCurrentSlide] = React.useState(0);
  
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [taskCompleted, setTaskCompleted] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    const storedLevel = parseInt(localStorage.getItem(LEVEL_STORAGE_KEY) || '1', 10);
    const storedXp = parseInt(localStorage.getItem(XP_STORAGE_KEY) || '0', 10);
    setLevel(storedLevel);
    setXp(storedXp);
  }, []);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: 'Honesty',
      ageGroup: '8-10',
    },
  });

  React.useEffect(() => {
    if (!carouselApi) return;
    
    const handleSelect = () => {
      setCurrentSlide(carouselApi.selectedScrollSnap());
      setAudioSrc(null);
      setVideoSrc(null);
    };

    carouselApi.on('select', handleSelect);
    return () => {
      carouselApi.off('select', handleSelect);
    };
  }, [carouselApi]);

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setResult(null);
    setAudioSrc(null);
    setVideoSrc(null);
    setTaskCompleted(false);
    try {
      const storyResult = await generatePersonalityDevStory(data);
      setResult(storyResult);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate the story. Please try again.',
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
      const { media } = await generateSpeechFromText({ text: textToNarrate, language });
      setAudioSrc(media);
    } catch (error) {
      console.error('Narration failed:', error);
      toast({ variant: 'destructive', title: 'Narration Failed' });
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
      const { videoDataUri } = await generateVideoFromStory({ prompt: videoPrompt });
      setVideoSrc(videoDataUri);
      toast({ title: 'Video Generated!' });
    } catch (error) {
      console.error('Video generation failed:', error);
      toast({ variant: 'destructive', title: 'Video Generation Failed' });
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  const handleCompleteTask = () => {
    let currentXp = xp;
    let currentLevel = level;

    currentXp += XP_PER_STORY;

    if (currentXp >= XP_FOR_NEXT_LEVEL) {
      currentLevel += 1;
      currentXp -= XP_FOR_NEXT_LEVEL;
      toast({
        title: 'Level Up!',
        description: `Congratulations! You've reached Level ${currentLevel}.`,
      });
    } else {
       toast({
        title: 'Task Complete!',
        description: `You've earned ${XP_PER_STORY} XP. Keep it up!`,
      });
    }

    setLevel(currentLevel);
    setXp(currentXp);
    localStorage.setItem(LEVEL_STORAGE_KEY, currentLevel.toString());
    localStorage.setItem(XP_STORAGE_KEY, currentXp.toString());
    setTaskCompleted(true);
  };

  const progressPercentage = (xp / XP_FOR_NEXT_LEVEL) * 100;

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">Personality Development</h1>
        <p className="text-muted-foreground">Generate stories that teach valuable life lessons and morals.</p>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle>Story Topic</CardTitle>
                  <CardDescription>
                    Choose a personality trait to build a story around.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="topic"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Personality Trait</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a trait" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {personalityTraits.map(trait => (
                                <SelectItem key={trait} value={trait}>{trait}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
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
                            <SelectItem value="5-7">5-7 years old</SelectItem>
                            <SelectItem value="8-10">8-10 years old</SelectItem>
                            <SelectItem value="11-13">11-13 years old</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter>
                  <Button type="submit" disabled={isLoading} className="w-full">
                    <Sparkles className="mr-2 h-4 w-4" />
                    {isLoading ? 'Generating Story...' : 'Generate New Story'}
                  </Button>
                </CardFooter>
              </Card>
            </form>
          </Form>

          <Card className="mt-8">
             <CardHeader>
                <CardTitle>Your Progress</CardTitle>
             </CardHeader>
             <CardContent className="space-y-4">
                <div className="flex justify-between items-center text-lg font-bold">
                    <div className="flex items-center gap-2">
                        <Star className="text-yellow-400" />
                        <span>Level {level}</span>
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">{xp} / {XP_FOR_NEXT_LEVEL} XP</span>
                </div>
                <Progress value={progressPercentage} />
             </CardContent>
          </Card>

        </div>

        <div className="space-y-4">
          <Card className="sticky top-20">
            <CardHeader>
                <CardTitle>Generated Moral Story</CardTitle>
                <CardDescription>
                    Review, listen to, or watch the generated story.
                </CardDescription>
            </CardHeader>
            <CardContent className="min-h-[450px]">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center h-full">
                    <Sparkles className="h-8 w-8 animate-pulse text-primary" />
                     <p className="mt-4 text-muted-foreground">Crafting a moral story...</p>
                  </div>
                ) : result ? (
                    <div className='space-y-4'>
                        <h3 className="text-xl font-bold font-headline text-primary text-center">{result.title}</h3>
                        <Carousel className="w-full" setApi={setCarouselApi}>
                            <CarouselContent>
                                {result.slides.map((slide, index) => (
                                <CarouselItem key={index}>
                                    <Card className="h-[260px] flex flex-col overflow-hidden">
                                        <CardContent className="p-4 flex flex-col gap-4 items-center h-full">
                                            <div className="relative w-full flex-grow-[2] bg-muted rounded-lg overflow-hidden">
                                                {videoSrc && currentSlide === index ? (
                                                    <video key={videoSrc} controls autoPlay className="w-full h-full object-contain">
                                                        <source src={videoSrc} type="video/mp4" />
                                                    </video>
                                                ) : slide.imageDataUri ? (
                                                    <Image 
                                                        src={slide.imageDataUri} 
                                                        alt={slide.imagePrompt} 
                                                        fill
                                                        className="object-contain p-2"
                                                        data-ai-hint={slide.imagePrompt}
                                                    />
                                                ) : null}
                                            </div>
                                            <p className="flex-grow-[1] text-sm text-muted-foreground leading-relaxed overflow-y-auto">{slide.paragraph}</p>
                                        </CardContent>
                                    </Card>
                                </CarouselItem>
                                ))}
                            </CarouselContent>
                            <CarouselPrevious className="-left-4" />
                            <CarouselNext className="-right-4" />
                        </Carousel>
                        
                        <Alert>
                            <Sparkles className="h-4 w-4" />
                            <AlertTitle>Moral of the Story</AlertTitle>
                            <AlertDescription>{result.moral}</AlertDescription>
                        </Alert>
                        
                        <div className="flex items-center justify-center gap-2 pt-2">
                            <Button onClick={handleNarration} disabled={isNarrating || isGeneratingVideo}>
                                {isNarrating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Volume2 className="mr-2 h-4 w-4" />}
                                Listen
                            </Button>
                            <Button onClick={handleVideoGeneration} disabled={isGeneratingVideo || isNarrating}>
                                {isGeneratingVideo ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Video className="mr-2 h-4 w-4" />}
                                Video
                            </Button>
                            <Button onClick={handleCompleteTask} disabled={taskCompleted}>
                                <CheckCircle className="mr-2 h-4 w-4" />
                                {taskCompleted ? 'Completed!' : 'Complete Task'}
                            </Button>
                        </div>
                        {audioSrc && (
                            <audio controls autoPlay src={audioSrc} className="w-full pt-2">
                                Your browser does not support the audio element.
                            </audio>
                        )}
                    </div>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
                    <Smile className='size-12 mb-4' />
                    <p className="font-semibold">Your generated story will appear here.</p>
                     <p className="text-sm">Select a trait to create a story with a moral.</p>
                  </div>
                )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
