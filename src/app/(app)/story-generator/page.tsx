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
import { generateStoriesFromLessonNotes } from '@/ai/flows/generate-stories-from-lesson-notes';
import { generateAudioFromText } from '@/ai/flows/generate-audio-from-text';
import { BookText, Sparkles, Volume2, Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

const formSchema = z.object({
  lessonNotes: z.string().min(20, 'Please enter at least 20 characters of lesson notes.'),
  ageGroup: z.string().nonempty('Please select an age group.'),
});

type FormValues = z.infer<typeof formSchema>;
type StoryResult = {
    story: string;
    imageDataUri?: string;
    audioDataUri?: string;
}

export default function StoryGeneratorPage() {
  const [result, setResult] = useState<StoryResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isNarrating, setIsNarrating] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      lessonNotes: '',
      ageGroup: '8-10',
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setResult(null);
    try {
      const storyResult = await generateStoriesFromLessonNotes(data);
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

  const handleNarrate = async () => {
      if(!result?.story) return;
      setIsNarrating(true);
      try {
          const audioResult = await generateAudioFromText(result.story);
          setResult((prev) => prev ? { ...prev, audioDataUri: audioResult.audioDataUri } : null);
      } catch (error) {
          console.error(error);
          toast({
              variant: 'destructive',
              title: 'Error',
              description: 'Failed to generate audio. Please try again.',
          });
      } finally {
          setIsNarrating(false);
      }
  }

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
            <CardHeader className="flex flex-row justify-between items-start">
                <div>
                    <CardTitle>Generated Story</CardTitle>
                    <CardDescription>
                        Here is the story generated from your lesson notes.
                    </CardDescription>
                </div>
                {result && !result.audioDataUri && (
                    <Button onClick={handleNarrate} disabled={isNarrating} variant="outline" size="sm">
                        {isNarrating ? <Loader2 className="mr-2 size-4 animate-spin"/> : <Volume2 className="mr-2 size-4" />}
                        Read Aloud
                    </Button>
                )}
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px] w-full rounded-md border p-4">
                {isLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <Sparkles className="h-8 w-8 animate-pulse text-primary" />
                  </div>
                ) : result ? (
                    <div className='space-y-4'>
                        {result.imageDataUri && (
                            <div className="relative aspect-video w-full overflow-hidden rounded-md bg-muted">
                                <Image src={result.imageDataUri} alt="Generated story illustration" layout="fill" objectFit="cover" data-ai-hint="story illustration" />
                            </div>
                        )}
                        {result.audioDataUri && (
                            <audio controls autoPlay className="w-full">
                                <source src={result.audioDataUri} type="audio/wav" />
                                Your browser does not support the audio element.
                            </audio>
                        )}
                        <p className="whitespace-pre-wrap leading-relaxed">{result.story}</p>
                    </div>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
                    <BookText className='size-12 mb-4' />
                    <p>Your generated story will appear here.</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
