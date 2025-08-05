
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
import { convertHandwritingToText } from '@/ai/flows/convert-handwriting-to-text';
import { Wand2, ScanLine, HelpCircle, Bot } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const formSchema = z.object({
  lessonContext: z.string().min(10, 'Please enter at least 10 characters.'),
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
      lessonContext: '',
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
        
        let clientX, clientY;
        if (event instanceof MouseEvent) {
          clientX = event.clientX;
          clientY = event.clientY;
        } else if (event.touches[0]) {
          clientX = event.touches[0].clientX;
          clientY = event.touches[0].clientY;
        } else {
            return { x: 0, y: 0 };
        }
        return {
            x: (clientX - rect.left) * (canvas.width / rect.width),
            y: (clientY - rect.top) * (canvas.height / rect.height),
        };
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
    
    // Resize observer to handle canvas resizing
    const resizeObserver = new ResizeObserver(entries => {
        if (!entries || entries.length === 0) return;
        const { width, height } = entries[0].contentRect;
        const dpr = window.devicePixelRatio || 1;
        if (canvas) {
            const currentDrawing = context?.getImageData(0, 0, canvas.width, canvas.height);

            canvas.width = width * dpr;
            canvas.height = height * dpr;
            const ctx = getCanvasContext();
            if(ctx) {
                ctx.scale(dpr, dpr);
                ctx.fillStyle = 'white';
                ctx.fillRect(0, 0, width, height);
                ctx.strokeStyle = 'black';
                ctx.lineWidth = 5;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';

                if (currentDrawing) {
                    // Create a temporary canvas to scale the old drawing
                    const tempCanvas = document.createElement('canvas');
                    tempCanvas.width = currentDrawing.width;
                    tempCanvas.height = currentDrawing.height;
                    const tempCtx = tempCanvas.getContext('2d');
                    if (tempCtx) {
                      tempCtx.putImageData(currentDrawing, 0, 0);
                      ctx.drawImage(tempCanvas, 0, 0, width, height);
                    }
                }
            }
        }
    });

    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }


    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);

    canvas.addEventListener('touchstart', startDrawing, { passive: false });
    canvas.addEventListener('touchmove', draw, { passive: false });
    canvas.addEventListener('touchend', stopDrawing);

    return () => {
      if (canvas.parentElement) {
        resizeObserver.unobserve(canvas.parentElement);
      }
      canvas.removeEventListener('mousedown', startDrawing);
      canvas.removeEventListener('mousemove', draw);
      canvas.removeEventListener('mouseup', stopDrawing);
      canvas.removeEventListener('mouseout', stopDrawing);
      canvas.removeEventListener('touchstart', startDrawing);
      canvas.removeEventListener('touchmove', draw);
      canvas.removeEventListener('touchend', stopDrawing);
    };
  }, []);

  const handleAnalyze = async (data: FormValues) => {
    setIsLoading(true);
    setSuggestions([]);
    setWhiteboardContent('');
    try {
      const canvas = canvasRef.current;
      if (!canvas) {
        toast({ variant: 'destructive', title: 'Error', description: 'Canvas not found.' });
        setIsLoading(false);
        return;
      }
      const handwritingImage = canvas.toDataURL('image/png');
      const textResult = await convertHandwritingToText({
        handwritingImage,
      });
      setWhiteboardContent(textResult.text);

      const suggestionsResult = await getSuggestionsFromMistakes({
        whiteboardContent: textResult.text,
        identifiedMistakes: data.lessonContext,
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
  
  const handleHelp = async () => {
    // Placeholder for help functionality
    toast({
        title: 'Help Requested',
        description: 'This feature is coming soon!',
    });
  }

  return (
    <div className="grid h-screen grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-8 p-4 flex flex-col">
        <div className="mb-4">
          <h1 className="text-2xl font-bold font-headline tracking-tight">Live Whiteboard</h1>
          <p className="text-muted-foreground">Draw on the canvas and use the controls to check for mistakes or ask for help.</p>
        </div>
        <Card className="flex-grow flex flex-col">
            <CardHeader className='border-b'>
                 <Select defaultValue="page1">
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Page 1" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="page1">Page 1</SelectItem>
                        <SelectItem value="page2">Page 2</SelectItem>
                        <SelectItem value="page3">Page 3</SelectItem>
                    </SelectContent>
                </Select>
            </CardHeader>
          <CardContent className="flex-grow p-0 relative">
            <canvas
              ref={canvasRef}
              className="absolute w-full h-full touch-none"
            />
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-4 border-l bg-slate-50/50 dark:bg-slate-900/20 p-4 flex flex-col h-screen overflow-y-auto">
        <Card className="flex-grow">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarImage src="https://i.pravatar.cc/150?u=a04258114e29026702d" />
                <AvatarFallback>AM</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-lg">Adithya Maringanti</CardTitle>
                <CardDescription>Provide context and analyze your work.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleAnalyze)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="lessonContext"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lesson Context</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., 'Intro to algebra for 7th graders.'"
                          className="min-h-[100px] resize-y"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading} className="w-full">
                  <ScanLine className="mr-2 h-4 w-4" />
                  {isLoading ? 'Analyzing...' : 'Analyze Board'}
                </Button>
              </form>
            </Form>

            <Button variant="outline" onClick={handleHelp} className="w-full">
                <HelpCircle className="mr-2 h-4 w-4" />
                Help Me!
            </Button>
            
            <div className="space-y-2 pt-4">
                 <h3 className="flex items-center gap-2 font-semibold text-foreground">
                    <Bot className="h-5 w-5" />
                    AI Feedback
                 </h3>
                 <div className="min-h-[200px] rounded-md border border-dashed bg-card p-4 text-center text-muted-foreground flex flex-col items-center justify-center">
                    {isLoading ? (
                        <Wand2 className="h-8 w-8 animate-pulse text-primary" />
                    ) : suggestions.length > 0 ? (
                        <div className="text-left w-full space-y-2">
                             {whiteboardContent && (
                                <div>
                                    <h4 className="font-semibold">Converted Text:</h4>
                                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{whiteboardContent}</p>
                                </div>
                            )}
                            <h4 className="font-semibold">Suggestions:</h4>
                            <ul className="space-y-2">
                            {suggestions.map((suggestion, index) => (
                                <li key={index} className="flex items-start text-sm">
                                <div className="mr-2 mt-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                                    {index + 1}
                                </div>
                                <span className="flex-1">{suggestion}</span>
                                </li>
                            ))}
                            </ul>
                        </div>
                    ) : (
                        <>
                            <ScanLine className="h-8 w-8 mb-2" />
                            <p className="text-sm">Draw and click "Analyze" or "Help Me!".</p>
                        </>
                    )}
                 </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
