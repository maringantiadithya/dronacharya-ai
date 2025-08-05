
'use client';

import { useState, useRef, useEffect } from 'react';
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { getSuggestionsFromMistakes } from '@/ai/flows/get-suggestions-from-mistakes';
import { convertHandwritingToText } from '@/ai/flows/convert-handwriting-to-text';
import { Wand2, Eraser } from 'lucide-react';

const formSchema = z.object({
  identifiedMistakes: z.string().min(10, 'Please enter at least 10 characters.'),
});

type FormValues = z.infer<typeof formSchema>;

export default function WhiteboardPage() {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [whiteboardContent, setWhiteboardContent] = useState('');
  const { toast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      identifiedMistakes: '',
    },
  });

  const getCanvasContext = () => {
    const canvas = canvasRef.current;
    return canvas?.getContext('2d');
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = getCanvasContext();
    if (context) {
      context.fillStyle = 'white';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = 'black';
      context.lineWidth = 5;
      context.lineCap = 'round';
      context.lineJoin = 'round';
    }

    const getMousePos = (event: MouseEvent | TouchEvent) => {
        const rect = canvas!.getBoundingClientRect();
        const scaleX = canvas!.width / rect.width;
        const scaleY = canvas!.height / rect.height;

        if (event instanceof MouseEvent) {
          return {
            x: (event.clientX - rect.left) * scaleX,
            y: (event.clientY - rect.top) * scaleY,
          };
        }
        if (event.touches[0]) {
          return {
            x: (event.touches[0].clientX - rect.left) * scaleX,
            y: (event.touches[0].clientY - rect.top) * scaleY,
          };
        }
        return { x: 0, y: 0 };
    };

    const startDrawing = (event: MouseEvent | TouchEvent) => {
      event.preventDefault();
      isDrawing.current = true;
      const pos = getMousePos(event);
      const context = getCanvasContext();
      context?.beginPath();
      context?.moveTo(pos.x, pos.y);
    };

    const draw = (event: MouseEvent | TouchEvent) => {
      event.preventDefault();
      if (!isDrawing.current) return;
      const pos = getMousePos(event);
      const context = getCanvasContext();
      context?.lineTo(pos.x, pos.y);
      context?.stroke();
    };

    const stopDrawing = () => {
      isDrawing.current = false;
      const context = getCanvasContext();
      context?.closePath();
    };

    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);

    canvas.addEventListener('touchstart', startDrawing);
    canvas.addEventListener('touchmove', draw);
    canvas.addEventListener('touchend', stopDrawing);

    return () => {
      canvas.removeEventListener('mousedown', startDrawing);
      canvas.removeEventListener('mousemove', draw);
      canvas.removeEventListener('mouseup', stopDrawing);
      canvas.removeEventListener('mouseout', stopDrawing);
      canvas.removeEventListener('touchstart', startDrawing);
      canvas.removeEventListener('touchmove', draw);
      canvas.removeEventListener('touchend', stopDrawing);
    };
  }, []);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const context = getCanvasContext();
    if (canvas && context) {
      context.fillStyle = 'white';
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
  };

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setSuggestions([]);
    setWhiteboardContent('');
    try {
      const canvas = canvasRef.current;
      if (!canvas) {
        toast({ variant: 'destructive', title: 'Error', description: 'Canvas not found.' });
        return;
      }
      const handwritingImage = canvas.toDataURL('image/png');
      const textResult = await convertHandwritingToText({
        handwritingImage,
      });
      setWhiteboardContent(textResult.text);

      const suggestionsResult = await getSuggestionsFromMistakes({
        whiteboardContent: textResult.text,
        identifiedMistakes: data.identifiedMistakes,
      });
      setSuggestions(suggestionsResult.suggestions);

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
                    Write on the canvas, describe the mistakes, then get suggestions.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Whiteboard Canvas</Label>
                    <div className="mt-2 rounded-md border bg-white">
                      <canvas
                        ref={canvasRef}
                        width={800}
                        height={300}
                        className="w-full touch-none"
                      />
                    </div>
                     <Button type="button" variant="outline" size="sm" onClick={clearCanvas} className="mt-2">
                      <Eraser className="mr-2 h-4 w-4" />
                      Clear Canvas
                    </Button>
                  </div>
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
            <CardContent className="min-h-[300px] space-y-4">
              {whiteboardContent && (
                  <div>
                    <h3 className="font-semibold">Converted Text:</h3>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{whiteboardContent}</p>
                  </div>
              )}
              {isLoading ? (
                 <div className="flex items-center justify-center h-full">
                   <Wand2 className="h-8 w-8 animate-pulse text-primary" />
                 </div>
              ) : suggestions.length > 0 ? (
                <div>
                  <h3 className="font-semibold">Suggestions:</h3>
                  <ul className="mt-2 space-y-3">
                    {suggestions.map((suggestion, index) => (
                      <li key={index} className="flex items-start">
                        <div className="mr-3 mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                          {index + 1}
                        </div>
                        <span className="flex-1">{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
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
