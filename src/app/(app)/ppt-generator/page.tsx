'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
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
import { generatePptFromLesson, type GeneratePptOutput, type Slide } from '@/ai/flows/generate-ppt-from-lesson';
import { Presentation, Sparkles, Loader2, FileText, X, Trash2, AlertCircle, RefreshCw } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';

const formSchema = z.object({
  lessonContext: z.string().min(20, 'Please enter at least 20 characters for the lesson context.'),
  numSlides: z.coerce
    .number({ invalid_type_error: 'Please enter a valid number.' })
    .min(1, 'Please enter at least 1 slide.')
    .max(10, 'You can generate a maximum of 10 slides.'),
  ageGroup: z.string().nonempty('Please select an age group.'),
});

type FormValues = z.infer<typeof formSchema>;

// Enhanced image validation function
const isValidDataUri = (uri: string): boolean => {
  if (!uri) return false;
  // Check if it's a proper data URI format
  const dataUriRegex = /^data:image\/(png|jpeg|jpg|gif|webp);base64,([A-Za-z0-9+/=]+)$/;
  return dataUriRegex.test(uri);
};

// Enhanced slide component with better error handling
const SlideImage = ({ slide, index }: { slide: Slide, index: number }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  const handleImageError = () => {
    console.error(`Failed to load image for slide ${index + 1}:`, slide.imageDataUri?.substring(0, 100) + '...');
    setImageError(true);
    setImageLoading(false);
  };

  const handleImageLoad = () => {
    setImageLoading(false);
    setImageError(false);
  };

  const retryImageLoad = () => {
    setImageError(false);
    setImageLoading(true);
  };

  // Check if we have a valid image URI
  const hasValidImage = slide.imageDataUri && isValidDataUri(slide.imageDataUri);

  return (
    <div className="md:w-1/2 w-full h-full relative bg-muted rounded-lg overflow-hidden">
      {hasValidImage && !imageError ? (
        <>
          {imageLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              <span className="ml-2 text-sm text-muted-foreground">Loading image...</span>
            </div>
          )}
          {/* Use regular img tag for better data URI support */}
          <img
            src={slide.imageDataUri}
            alt={slide.title}
            className="w-full h-full object-contain p-2"
            onLoad={handleImageLoad}
            onError={handleImageError}
            style={{ display: imageLoading ? 'none' : 'block' }}
          />
        </>
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-4">
          {imageError ? (
            <>
              <AlertCircle className="h-12 w-12 mb-2 text-destructive" />
              <p className="text-center mb-2">Failed to load image</p>
              <Button variant="outline" size="sm" onClick={retryImageLoad}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            </>
          ) : !slide.imageDataUri ? (
            <>
              <FileText className="h-12 w-12 mb-2" />
              <p className="text-center">No image generated</p>
            </>
          ) : (
            <>
              <AlertCircle className="h-12 w-12 mb-2 text-yellow-500" />
              <p className="text-center">Invalid image format</p>
            </>
          )}
          {slide.imagePrompt && (
            <p className="text-xs text-center mt-2 opacity-75">
              Expected: {slide.imagePrompt}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default function PptGeneratorPage() {
  const [result, setResult] = useState<GeneratePptOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPresenting, setIsPresenting] = useState(false);
  const [generationProgress, setGenerationProgress] = useState('');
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
    setGenerationProgress('Initializing...');
    
    try {
      // Add progress updates
      setGenerationProgress('Analyzing lesson content...');
      await new Promise(resolve => setTimeout(resolve, 500)); // Small delay for UX
      
      setGenerationProgress('Generating slide content...');
      const pptResult = await generatePptFromLesson(data);
      
      setGenerationProgress('Processing images...');
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Validate the result
      if (!pptResult || !pptResult.slides || pptResult.slides.length === 0) {
        throw new Error('No slides were generated');
      }

      // Log image data for debugging
      pptResult.slides.forEach((slide, index) => {
        console.log(`Slide ${index + 1} image status:`, {
          hasImage: !!slide.imageDataUri,
          isValidFormat: slide.imageDataUri ? isValidDataUri(slide.imageDataUri) : false,
          imagePrompt: slide.imagePrompt,
          previewLength: slide.imageDataUri?.length || 0
        });
      });

      setResult(pptResult);
      setGenerationProgress('Complete!');
      
      toast({
        title: 'Success!',
        description: `Generated ${pptResult.slides.length} slides successfully.`,
      });
    } catch (error) {
      console.error('PPT Generation Error:', error);
      setGenerationProgress('');
      
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: error instanceof Error ? error.message : 'Failed to generate the presentation. Please try again.',
      });
    } finally {
      setIsLoading(false);
      setTimeout(() => setGenerationProgress(''), 2000);
    }
  };
  
  const handleStartPresentation = () => {
    if (result && result.slides.length > 0) {
      setIsPresenting(true);
    }
  };

  const regenerateSlide = async (slideIndex: number) => {
    if (!result) return;
    
    try {
      // This would need to be implemented in your AI flow
      // const updatedSlide = await regenerateSlideImage(result.slides[slideIndex]);
      // const updatedSlides = [...result.slides];
      // updatedSlides[slideIndex] = updatedSlide;
      // setResult({ ...result, slides: updatedSlides });
      
      toast({
        title: 'Feature Coming Soon',
        description: 'Individual slide regeneration will be available in a future update.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Regeneration Failed',
        description: 'Could not regenerate the slide. Please try generating the full presentation again.',
      });
    }
  };

  if (isPresenting && result) {
    return <PresentationView slides={result.slides} onExit={() => setIsPresenting(false)} />;
  }

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">PPT Generator</h1>
        <p className="text-muted-foreground">Turn your lesson context into an engaging presentation with AI-generated images.</p>
      </div>
      
      {/* Debug information in development */}
      {process.env.NODE_ENV === 'development' && result && (
        <Alert className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Debug: Generated {result.slides.length} slides. 
            Images: {result.slides.filter(s => s.imageDataUri).length} generated, 
            {result.slides.filter(s => s.imageDataUri && isValidDataUri(s.imageDataUri)).length} valid format.
          </AlertDescription>
        </Alert>
      )}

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
                            placeholder="e.g., The water cycle, including evaporation, condensation, and precipitation. Explain how water moves through the environment and changes states..."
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
                              <Input 
                                type="number" 
                                min="1" 
                                max="10" 
                                {...field} 
                                onChange={event => field.onChange(+event.target.value)} 
                              />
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
                                <SelectItem value="14-16">14-16 years</SelectItem>
                                <SelectItem value="17-18">17-18 years</SelectItem>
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
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Generate Presentation
                      </>
                    )}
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
                Review the slides generated by the AI. Images are automatically created for each slide.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex flex-col items-center justify-center h-[40vh]">
                  <div className="relative">
                    <Sparkles className="h-16 w-16 animate-pulse text-primary" />
                    <div className="absolute inset-0 h-16 w-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                  </div>
                  <p className="mt-6 text-lg font-medium">Creating your presentation...</p>
                  {generationProgress && (
                    <p className="text-sm text-muted-foreground mt-2">{generationProgress}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-4 max-w-md text-center">
                    This process includes content generation and AI image creation, which may take a few moments.
                  </p>
                </div>
              ) : result ? (
                <Carousel className="w-full">
                  <CarouselContent>
                    {result.slides.map((slide, index) => (
                      <CarouselItem key={index}>
                        <div className="p-1">
                          <Card className="h-[50vh] flex flex-col overflow-hidden">
                            <div className="flex-grow p-6 flex flex-col md:flex-row items-center gap-6">
                                <SlideImage slide={slide} index={index} />
                                <div className="md:w-1/2 w-full h-full flex flex-col space-y-4">
                                    <div className="bg-primary/10 border-l-4 border-primary p-3 rounded-r-lg">
                                        <h3 className="text-xl font-bold text-primary font-headline">
                                            {index + 1}. {slide.title}
                                        </h3>
                                    </div>
                                    <ul className="list-disc pl-5 space-y-2 text-sm md:text-base text-muted-foreground flex-grow overflow-y-auto">
                                        {slide.content.map((point, i) => (
                                        <li key={i} className="leading-relaxed">{point}</li>
                                        ))}
                                    </ul>
                                    {/* Optional regenerate button for individual slides */}
                                    {process.env.NODE_ENV === 'development' && (
                                      <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={() => regenerateSlide(index)}
                                        className="self-start"
                                      >
                                        <RefreshCw className="h-3 w-3 mr-1" />
                                        Regenerate
                                      </Button>
                                    )}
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
                  <FileText className='size-16 mb-4 text-muted-foreground/50' />
                  <p className="font-semibold text-lg">Your generated presentation will appear here</p>
                  <p className="text-sm mt-2 max-w-md">
                    Fill out the lesson details above and click "Generate Presentation" to create slides with AI-generated images and content.
                  </p>
                </div>
              )}
            </CardContent>
             {result && (
              <CardFooter className="flex justify-center gap-2">
                <Button onClick={handleStartPresentation} size="lg">
                  <Presentation className="mr-2 h-5 w-5" />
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

// Enhanced full-screen presentation view component
function PresentationView({ slides, onExit }: { slides: Slide[], onExit: () => void }) {
  const [api, setApi] = useState<CarouselApi>();
  const [currentSlide, setCurrentSlide] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    if (!api) return;
    
    const handleSelect = () => {
      setCurrentSlide(api.selectedScrollSnap());
      clearCanvas();
    };

    api.on("select", handleSelect);
    return () => { api.off("select", handleSelect) };
  }, [api]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight' || event.key === ' ') {
        api?.scrollNext();
      } else if (event.key === 'ArrowLeft') {
        api?.scrollPrev();
      } else if (event.key === 'Escape') {
        onExit();
      } else if (event.key === 'c' || event.key === 'C') {
        clearCanvas();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [api, onExit]);

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const context = canvas.getContext('2d');
    contextRef.current = context;
    
    const parent = canvas.parentElement;
    if (parent) {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    }
    
    if (context) {
      context.strokeStyle = '#ef4444'; // red color
      context.lineWidth = 4;
      context.lineCap = 'round';
      context.lineJoin = 'round';
    }
  }, []);

  useEffect(() => {
    setupCanvas();
    const handleResize = () => setupCanvas();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setupCanvas]);
  
  const getCoordinates = (event: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { offsetX: 0, offsetY: 0 };
    const rect = canvas.getBoundingClientRect();

    if (event.nativeEvent instanceof MouseEvent) {
      return { 
        offsetX: event.nativeEvent.clientX - rect.left, 
        offsetY: event.nativeEvent.clientY - rect.top 
      };
    }
    if (event.nativeEvent instanceof TouchEvent && event.nativeEvent.touches.length > 0) {
      const touch = event.nativeEvent.touches[0];
      return { 
        offsetX: touch.clientX - rect.left, 
        offsetY: touch.clientY - rect.top 
      };
    }
    return { offsetX: 0, offsetY: 0 };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const { offsetX, offsetY } = getCoordinates(e);
    contextRef.current?.beginPath();
    contextRef.current?.moveTo(offsetX, offsetY);
    setIsDrawing(true);
  };

  const stopDrawing = () => {
    contextRef.current?.closePath();
    setIsDrawing(false);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const { offsetX, offsetY } = getCoordinates(e);
    contextRef.current?.lineTo(offsetX, offsetY);
    contextRef.current?.stroke();
  };
  
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (canvas && context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      <div className="flex-grow relative">
        <Carousel setApi={setApi} className="w-full h-full">
          <CarouselContent>
            {slides.map((slide, index) => (
              <CarouselItem key={index} className="w-full h-full">
                <div className="w-full h-full p-8">
                  <Card className="w-full h-full flex flex-col overflow-hidden shadow-2xl">
                     <div className="flex-grow p-8 flex flex-col md:flex-row items-center gap-8">
                        <SlideImage slide={slide} index={index} />
                        <div className="md:w-1/2 w-full h-full flex flex-col space-y-6">
                            <div className="bg-primary/10 border-l-4 border-primary p-4 rounded-r-lg">
                                <h3 className="text-4xl font-bold text-primary font-headline leading-tight">
                                    {index + 1}. {slide.title}
                                </h3>
                            </div>
                            <ul className="list-disc pl-6 space-y-3 text-xl text-muted-foreground flex-grow overflow-y-auto">
                                {slide.content.map((point, i) => (
                                <li key={i} className="leading-relaxed">{point}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                  </Card>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="absolute inset-0 pointer-events-none">
             <canvas 
                ref={canvasRef}
                className="w-full h-full pointer-events-auto cursor-crosshair"
                onMouseDown={startDrawing}
                onMouseUp={stopDrawing}
                onMouseMove={draw}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchEnd={stopDrawing}
                onTouchMove={draw}
             />
          </div>
          <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-10 h-12 w-12" />
          <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-10 h-12 w-12" />
        </Carousel>
      </div>
      <div className="bg-background/95 backdrop-blur-sm p-3 flex justify-between items-center border-t shadow-lg">
        <div className="flex items-center gap-4">
          <p className="text-sm font-medium">Slide {currentSlide + 1} of {slides.length}</p>
          <div className="text-xs text-muted-foreground">
            Use ← → arrows or Space to navigate • Press C to clear drawings • Esc to exit
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={clearCanvas} title="Clear Drawings (C)">
            <Trash2 className="size-4" />
          </Button>
          <Button variant="destructive" onClick={onExit} title="Exit Presentation (Esc)">
            <X className="mr-2 size-4"/>
            Exit Fullscreen
          </Button>
        </div>
      </div>
    </div>
  );
}