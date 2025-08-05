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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { recommendFixes } from '@/ai/flows/recommend-fixes';
import { Lightbulb, Terminal } from 'lucide-react';

const formSchema = z.object({
  code: z.string().min(10, 'Please enter at least 10 characters of code.'),
  language: z.string().nonempty('Please select a language.'),
});

type FormValues = z.infer<typeof formSchema>;

export default function DebuggerPage() {
  const [fixes, setFixes] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code: '',
      language: 'javascript',
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setFixes([]);
    try {
      const result = await recommendFixes(data);
      setFixes(result.fixes);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to get fixes. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">Real-Time Debugging</h1>
        <p className="text-muted-foreground">Find errors in your code and get AI-powered recommendations.</p>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle>Code Editor</CardTitle>
                  <CardDescription>
                    Enter your code and select the language to get bug fixes.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="language"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Language</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a language" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="javascript">JavaScript</SelectItem>
                            <SelectItem value="python">Python</SelectItem>
                            <SelectItem value="typescript">TypeScript</SelectItem>
                            <SelectItem value="java">Java</SelectItem>
                            <SelectItem value="csharp">C#</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="code"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Code</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="function greet() { console.log('Hello, world!); }"
                            className="min-h-[300px] resize-y font-code"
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
                    <Terminal className="mr-2 h-4 w-4" />
                    {isLoading ? 'Analyzing...' : 'Recommend Fixes'}
                  </Button>
                </CardFooter>
              </Card>
            </form>
          </Form>
        </div>

        <div className="space-y-4">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle>Recommended Fixes</CardTitle>
              <CardDescription>
                AI-powered recommendations to fix the bugs in your code.
              </CardDescription>
            </CardHeader>
            <CardContent className="min-h-[400px]">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <Terminal className="h-8 w-8 animate-pulse text-primary" />
                </div>
              ) : fixes.length > 0 ? (
                <ul className="space-y-4">
                  {fixes.map((fix, index) => (
                    <li key={index} className="flex items-start gap-3 rounded-md border bg-card p-4">
                      <Lightbulb className="h-5 w-5 flex-shrink-0 text-accent" />
                      <p className="flex-1 font-code text-sm">{fix}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                 <div className="flex h-full items-center justify-center text-center text-muted-foreground">
                  <p>Fixes will appear here. If no fixes are shown, your code might be error-free!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
