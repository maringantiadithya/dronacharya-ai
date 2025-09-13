
"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Presentation, Sparkles, FileText, X, Trash2, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { generatePptFromLesson, type GeneratePptOutput, type Slide } from '@/ai/flows/generate-ppt-from-lesson';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel';

interface FormData {
  lessonContext: string;
  numSlides: number;
  ageGroup: string;
}

// Form validation
const validateForm = (data: FormData): string[] => {
  const errors: string[] = [];
  
  if (!data.lessonContext || data.lessonContext.length < 10) {
    errors.push('Please enter at least 10 characters for the lesson context.');
  }
  
  if (!data.numSlides || data.numSlides < 1 || data.numSlides > 10) {
    errors.push('Please enter between 1 and 10 slides.');
  }
  
  if (!data.ageGroup) {
    errors.push('Please select an age group.');
  }
  
  return errors;
};

// Presentation View Component
const PresentationView = ({ slides, onExit }: { slides: Slide[], onExit: () => void }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    contextRef.current = canvas.getContext('2d');
    const parent = canvas.parentElement;
    if (parent) {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    }
    if (contextRef.current) {
      contextRef.current.strokeStyle = '#ef4444';
      contextRef.current.lineWidth = 4;
      contextRef.current.lineCap = 'round';
    }
  }, []);

  useEffect(() => {
    setupCanvas();
    window.addEventListener('resize', setupCanvas);
    return () => window.removeEventListener('resize', setupCanvas);
  }, [setupCanvas]);

  const getCoordinates = (event: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { offsetX: 0, offsetY: 0 };
    const rect = canvas.getBoundingClientRect();

    if (event.nativeEvent instanceof MouseEvent) {
      return { offsetX: event.nativeEvent.clientX - rect.left, offsetY: event.nativeEvent.clientY - rect.top };
    }
    if (event.nativeEvent instanceof TouchEvent && event.nativeEvent.touches.length > 0) {
      const touch = event.nativeEvent.touches[0];
      return { offsetX: touch.clientX - rect.left, offsetY: touch.clientY - rect.top };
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

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
      clearCanvas();
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
      clearCanvas();
    }
  };

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      <div className="flex-grow relative">
        <div className="w-full h-full">
            {slides.map((slide, index) => (
              <div key={index} className={`w-full h-full p-8 ${index === currentSlide ? 'block' : 'hidden'}`}>
                <Card className="w-full h-full flex flex-col overflow-hidden">
                  <CardContent className="flex-grow p-6 flex flex-col md:flex-row items-center gap-6">
                    <div className="md:w-1/2 w-full h-full relative bg-muted rounded-lg overflow-hidden">
                      {slide.imageDataUri ? (
                        <Image 
                          src={slide.imageDataUri} 
                          alt={slide.title} 
                          fill
                          className="object-contain p-2"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-muted-foreground">
                          <p>No image generated</p>
                        </div>
                      )}
                    </div>
                    <div className="md:w-1/2 w-full h-full flex flex-col space-y-4">
                      <div className="bg-primary/10 border-l-4 border-primary p-3 rounded-r-lg">
                        <h3 className="text-3xl font-bold text-primary">
                          {index + 1}. {slide.title}
                        </h3>
                      </div>
                      <ul className="list-disc pl-5 space-y-2 text-lg text-muted-foreground flex-grow">
                        {slide.content.map((point, i) => (
                          <li key={i}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          <div className="absolute inset-0 pointer-events-none">
            <canvas 
              ref={canvasRef}
              className="w-full h-full pointer-events-auto"
              onMouseDown={startDrawing}
              onMouseUp={stopDrawing}
              onMouseMove={draw}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchEnd={stopDrawing}
              onTouchMove={draw}
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10"
            onClick={prevSlide}
            disabled={currentSlide === 0}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10"
            onClick={nextSlide}
            disabled={currentSlide === slides.length - 1}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="bg-muted p-4 flex justify-center items-center gap-4 border-t">
        <p className="text-sm text-muted-foreground">Slide {currentSlide + 1} of {slides.length}</p>
        <Button variant="outline" size="icon" onClick={clearCanvas}>
          <Trash2 className="w-5 h-5" />
          <span className="sr-only">Clear Drawings</span>
        </Button>
        <Button variant="destructive" onClick={onExit}>
          <X className="mr-2 w-4 h-4"/>
          Exit Fullscreen
        </Button>
      </div>
    </div>
  );
};

// Main Component
export default function PptGeneratorPage() {
  const [result, setResult] = useState<GeneratePptOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPresenting, setIsPresenting] = useState(false);
  const { toast } = useToast();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const [formData, setFormData] = useState<FormData>({
    lessonContext: '',
    numSlides: 5,
    ageGroup: '8-10',
  });

  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationErrors = validateForm(formData);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    setErrors([]);
    setIsLoading(true);
    setResult(null);
    
    try {
      const pptResult = await generatePptFromLesson(formData);
      setResult(pptResult);
      toast({
        title: 'Success',
        description: 'Presentation generated successfully!',
      });
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Failed to generate the presentation. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartPresentation = () => {
    if (result && result.slides.length > 0) {
      setIsPresenting(true);
    }
  };

  if (!isMounted) {
    return null; // or a loading spinner
  }

  if (isPresenting && result) {
    return <PresentationView slides={result.slides} onExit={() => setIsPresenting(false)} />;
  }

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">PPT Generator</h1>
        <p className="text-muted-foreground">Turn your lesson context into an engaging presentation.</p>
      </div>
      
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <form onSubmit={handleSubmit}>
              <CardHeader>
                <CardTitle>Lesson Details</CardTitle>
                <CardDescription>
                  Provide the lesson context and target audience for your presentation.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {errors.length > 0 && (
                  <div className="bg-red-50 border border-red-200 rounded-md p-4">
                    <ul className="text-red-700 text-sm space-y-1">
                      {errors.map((error, index) => (
                        <li key={index}>• {error}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                <div>
                  <Label>Lesson Context</Label>
                  <Textarea
                    placeholder="e.g., The water cycle, including evaporation, condensation, and precipitation..."
                    value={formData.lessonContext}
                    onChange={(e) => setFormData({...formData, lessonContext: e.target.value})}
                    className="min-h-[150px] resize-y mt-2"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Number of Slides</Label>
                    <Input
                      type="number"
                      min="1"
                      max="10"
                      value={formData.numSlides}
                      onChange={(e) => setFormData({...formData, numSlides: parseInt(e.target.value) || 1})}
                      className="mt-2"
                    />
                  </div>
                  
                  <div>
                    <Label>Age Group</Label>
                     <Select value={formData.ageGroup} onValueChange={(value) => setFormData({ ...formData, ageGroup: value })}>
                        <SelectTrigger className="mt-2">
                            <SelectValue placeholder="Select Age Group" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="5-7">5-7 years</SelectItem>
                            <SelectItem value="8-10">8-10 years</SelectItem>
                            <SelectItem value="11-13">11-13 years</SelectItem>
                        </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating Presentation...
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
                <Carousel
                  opts={{
                    align: "start",
                  }}
                  className="w-full"
                >
                  <CarouselContent>
                    {result.slides.map((slide, index) => (
                      <CarouselItem key={index}>
                        <div className="p-1">
                          <Card className="h-[50vh] flex flex-col overflow-hidden">
                            <CardContent className="flex-grow p-6 flex flex-col md:flex-row items-center gap-6">
                              <div className="md:w-1/2 w-full h-full relative bg-muted rounded-lg overflow-hidden">
                                {slide.imageDataUri ? (
                                  <Image 
                                    src={slide.imageDataUri} 
                                    alt={slide.title} 
                                    fill
                                    className="object-contain p-2"
                                  />
                                ) : (
                                  <div className="flex items-center justify-center h-full text-muted-foreground">
                                    <p>No image generated</p>
                                  </div>
                                )}
                              </div>
                              <div className="md:w-1/2 w-full h-full flex flex-col space-y-4">
                                <div className="bg-primary/10 border-l-4 border-primary p-3 rounded-r-lg">
                                  <h3 className="text-xl font-bold text-primary">
                                    {index + 1}. {slide.title}
                                  </h3>
                                </div>
                                <ul className="list-disc pl-5 space-y-2 text-sm md:text-base text-muted-foreground flex-grow">
                                  {slide.content.map((point, i) => (
                                    <li key={i}>{point}</li>
                                  ))}
                                </ul>
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious />
                  <CarouselNext />
                </Carousel>
              ) : (
                <div className="flex h-[40vh] flex-col items-center justify-center text-center text-muted-foreground">
                  <FileText className="w-12 h-12 mb-4" />
                  <p className="font-semibold">Your generated presentation will appear here.</p>
                  <p className="text-sm">Fill out the form and click "Generate" to start.</p>
                </div>
              )}
            </CardContent>
            {result && (
              <CardFooter className="flex justify-center">
                <Button onClick={handleStartPresentation}>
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

    