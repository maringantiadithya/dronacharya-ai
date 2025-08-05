'use client';

import { useState } from 'react';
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
import { useToast } from '@/hooks/use-toast';
import { getSuggestionsFromMistakes } from '@/ai/flows/get-suggestions-from-mistakes';
import { Wand2 } from 'lucide-react';

const formSchema = z.object({
  whiteboardContent: z.string().min(10, 'Please enter at least 10 characters.'),
  identifiedMistakes: z.string().min(10, 'Please enter at least 10 characters.'),
});

type FormValues = z.infer<typeof formSchema>;

export default function WhiteboardPage() {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      whiteboardContent: '',
      identifiedMistakes: '',
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setSuggestions([]);
    try {
      const result = await getSuggestionsFromMistakes(data);
      setSuggestions(result.suggestions);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to get suggestions. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
       <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">Interactive Whiteboard</h1>
        <p className="text-muted-foreground">Get AI-powered suggestions based on lesson content and identified mistakes.</p>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle>Lesson Content</CardTitle>
                  <CardDescription>
                    Enter the content from the whiteboard and the mistakes you've noticed.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="whiteboardContent"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Whiteboard Content</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="e.g., The mitochondia is the powerhouse of the cell..."
                            className="min-h-[200px] resize-y"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="identifiedMistakes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Identified Mistakes</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="e.g., Student misspelled 'mitochondria' and confused its function with the nucleus."
                            className="min-h-[100px] resize-y"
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
                    <Wand2 className="mr-2 h-4 w-4" />
                    {isLoading ? 'Getting Suggestions...' : 'Get Suggestions'}
                  </Button>
                </CardFooter>
              </Card>
            </form>
          </Form>
        </div>

        <div className="space-y-4">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle>AI Suggestions</CardTitle>
              <CardDescription>
                Here are some suggestions to help the student improve.
              </CardDescription>
            </CardHeader>
            <CardContent className="min-h-[300px]">
              {isLoading ? (
                 <div className="flex items-center justify-center h-full">
                   <Wand2 className="h-8 w-8 animate-pulse text-primary" />
                 </div>
              ) : suggestions.length > 0 ? (
                <ul className="space-y-3">
                  {suggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-start">
                      <div className="mr-3 mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                        {index + 1}
                      </div>
                      <span className="flex-1">{suggestion}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex h-full items-center justify-center text-center text-muted-foreground">
                  <p>Suggestions will appear here once you submit the content.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
