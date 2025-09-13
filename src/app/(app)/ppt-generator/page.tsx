"use client";
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Presentation, Sparkles, FileText, X, Trash2, Loader2 } from 'lucide-react';

// Types
interface Slide {
  title: string;
  content: string[];
  imagePrompt: string;
  imageDataUri?: string;
}

interface GeneratePptOutput {
  slides: Slide[];
}

interface FormData {
  lessonContext: string;
  numSlides: number;
  ageGroup: string;
}

// UI Components
const Button = ({ children, onClick, disabled = false, variant = 'default', size = 'default', className = '', type = 'button' }: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'default' | 'outline' | 'destructive';
  size?: 'default' | 'icon';
  className?: string;
  type?: 'button' | 'submit';
}) => {
  const baseClasses = 'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';
  const variants = {
    default: 'bg-blue-600 text-white hover:bg-blue-700',
    outline: 'border border-gray-300 bg-white hover:bg-gray-50',
    destructive: 'bg-red-600 text-white hover:bg-red-700'
  };
  const sizes = {
    default: 'h-10 py-2 px-4',
    icon: 'h-10 w-10'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
};

const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-lg border bg-white shadow-sm ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-col space-y-1.5 p-6">
    {children}
  </div>
);

const CardTitle = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-2xl font-semibold leading-none tracking-tight">
    {children}
  </h3>
);

const CardDescription = ({ children }: { children: React.ReactNode }) => (
  <p className="text-sm text-gray-600">
    {children}
  </p>
);

const CardContent = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`p-6 pt-0 ${className}`}>
    {children}
  </div>
);

const CardFooter = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`flex items-center p-6 pt-0 ${className}`}>
    {children}
  </div>
);

const Input = ({ type = 'text', placeholder = '', value, onChange, min, max, className = '' }: {
  type?: string;
  placeholder?: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  min?: string;
  max?: string;
  className?: string;
}) => (
  <input
    type={type}
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    min={min}
    max={max}
    className={`flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
  />
);

const Textarea = ({ placeholder = '', value, onChange, className = '' }: {
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  className?: string;
}) => (
  <textarea
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    className={`flex min-h-[80px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
  />
);

const Select = ({ value, onChange, children }: {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
  >
    {children}
  </select>
);

const Label = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}>
    {children}
  </label>
);

// Toast functionality
const useToast = () => {
  const [toasts, setToasts] = useState<Array<{ id: number; title: string; description: string; variant: string }>>([]);

  const toast = ({ title, description, variant = 'default' }: { title: string; description: string; variant?: string }) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, title, description, variant }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  };

  const ToastContainer = () => (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map(t => (
        <div key={t.id} className={`p-4 rounded-md shadow-lg ${t.variant === 'destructive' ? 'bg-red-600 text-white' : 'bg-white border'}`}>
          <div className="font-medium">{t.title}</div>
          <div className="text-sm opacity-90">{t.description}</div>
        </div>
      ))}
    </div>
  );

  return { toast, ToastContainer };
};

// Carousel Component
const Carousel = ({ children, currentIndex, onIndexChange }: {
  children: React.ReactNode;
  currentIndex: number;
  onIndexChange: (index: number) => void;
}) => {
  return (
    <div className="relative w-full">
      {children}
    </div>
  );
};

const CarouselContent = ({ children, currentIndex }: {
  children: React.ReactNode;
  currentIndex: number;
}) => {
  const slides = React.Children.toArray(children);
  
  return (
    <div className="overflow-hidden">
      <div 
        className="flex transition-transform duration-300 ease-in-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <div key={index} className="w-full flex-shrink-0">
            {slide}
          </div>
        ))}
      </div>
    </div>
  );
};

const CarouselItem = ({ children }: { children: React.ReactNode }) => (
  <div className="w-full">
    {children}
  </div>
);

const CarouselPrevious = ({ onClick, disabled }: { onClick: () => void; disabled: boolean }) => (
  <Button
    variant="outline"
    size="icon"
    className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10"
    onClick={onClick}
    disabled={disabled}
  >
    <ChevronLeft className="h-4 w-4" />
  </Button>
);

const CarouselNext = ({ onClick, disabled }: { onClick: () => void; disabled: boolean }) => (
  <Button
    variant="outline"
    size="icon"
    className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10"
    onClick={onClick}
    disabled={disabled}
  >
    <ChevronRight className="h-4 w-4" />
  </Button>
);

// AI Generation Functions
const generatePptFromLesson = async (data: FormData): Promise<GeneratePptOutput> => {
  // First, let's create a fallback version that works without API key
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  
  if (!apiKey || apiKey === 'your-gemini-api-key-here') {
    console.warn('No valid Gemini API key found. Using demo data.');
    return generateDemoPresentation(data);
  }
  
  const prompt = `Create a ${data.numSlides}-slide educational presentation for ${data.ageGroup} year olds about: ${data.lessonContext}

Please respond with ONLY a JSON object in this exact format:
{
  "slides": [
    {
      "title": "Slide Title",
      "content": ["Bullet point 1", "Bullet point 2", "Bullet point 3"],
      "imagePrompt": "A detailed description for generating an educational image"
    }
  ]
}

Make sure:
- Content is age-appropriate for ${data.ageGroup} year olds
- Each slide has 2-4 bullet points
- Image prompts describe colorful, engaging educational illustrations
- Language is simple and clear for the target age group`;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('API Error:', errorData);
      throw new Error(`HTTP error! status: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const result = await response.json();
    
    if (!result.candidates || !result.candidates[0] || !result.candidates[0].content) {
      throw new Error('Invalid API response structure');
    }
    
    const text = result.candidates[0].content.parts[0].text;
    
    // Clean up the response to extract JSON
    let jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      // Try to find JSON with ```json wrapper
      jsonMatch = text.match(/```json\s*(\{[\s\S]*\})\s*```/);
      if (jsonMatch) {
        jsonMatch[0] = jsonMatch[1];
      }
    }
    
    if (!jsonMatch) {
      console.error('Raw response:', text);
      throw new Error('No valid JSON found in response');
    }
    
    const slidesData = JSON.parse(jsonMatch[0]);
    
    if (!slidesData.slides || !Array.isArray(slidesData.slides)) {
      throw new Error('Invalid slides data structure');
    }
    
    // Generate images for each slide
    const slidesWithImages = await Promise.all(
      slidesData.slides.map(async (slide: Slide) => {
        try {
          const imageDataUri = await generateImage(slide.imagePrompt);
          return { ...slide, imageDataUri };
        } catch (error) {
          console.error('Error generating image:', error);
          return slide;
        }
      })
    );

    return { slides: slidesWithImages };
  } catch (error) {
    console.error('Error generating presentation:', error);
    // Fallback to demo data if API fails
    return generateDemoPresentation(data);
  }
};

// Demo/Fallback function when API is not available
const generateDemoPresentation = async (data: FormData): Promise<GeneratePptOutput> => {
  const topics = data.lessonContext.toLowerCase();
  let demoSlides: Slide[] = [];

  // Generate content based on common educational topics
  if (topics.includes('water') || topics.includes('cycle')) {
    demoSlides = [
      {
        title: "What is the Water Cycle?",
        content: [
          "Water moves around Earth in a continuous cycle",
          "It changes from liquid to gas to solid and back again",
          "This process happens over and over again"
        ],
        imagePrompt: "Colorful diagram showing the water cycle with sun, clouds, rain, and ocean"
      },
      {
        title: "Evaporation",
        content: [
          "The sun heats up water in oceans, lakes, and rivers",
          "Water changes from liquid to invisible water vapor",
          "This water vapor rises up into the sky"
        ],
        imagePrompt: "Bright sun shining over blue ocean with water vapor rising"
      },
      {
        title: "Condensation",
        content: [
          "Water vapor cools down high in the sky",
          "It changes back into tiny water droplets",
          "These droplets form clouds"
        ],
        imagePrompt: "Fluffy white clouds forming in a blue sky"
      }
    ];
  } else if (topics.includes('plant') || topics.includes('grow')) {
    demoSlides = [
      {
        title: "How Plants Grow",
        content: [
          "Plants need sunlight, water, and soil to grow",
          "They start as tiny seeds",
          "With care, they grow into big plants"
        ],
        imagePrompt: "Colorful garden with growing plants and flowers in sunlight"
      },
      {
        title: "What Plants Need",
        content: [
          "Sunlight gives plants energy",
          "Water keeps them healthy",
          "Good soil provides nutrients"
        ],
        imagePrompt: "Happy cartoon plant with sun, water drops, and rich soil"
      }
    ];
  } else {
    // Generic educational content
    demoSlides = [
      {
        title: `Learning About ${data.lessonContext.split(' ').slice(0, 3).join(' ')}`,
        content: [
          "This is an exciting topic to explore",
          "We'll learn many interesting facts",
          "Let's discover something new together"
        ],
        imagePrompt: "Colorful educational scene with books, stars, and happy children learning"
      },
      {
        title: "Key Facts",
        content: [
          "There are many important things to remember",
          "Each fact helps us understand better",
          "Knowledge makes us smarter and wiser"
        ],
        imagePrompt: "Bright lightbulb with colorful ideas floating around it"
      }
    ];
  }

  // Limit to requested number of slides
  const selectedSlides = demoSlides.slice(0, data.numSlides);
  
  // If we need more slides, create generic ones
  while (selectedSlides.length < data.numSlides) {
    selectedSlides.push({
      title: `Learning Point ${selectedSlides.length + 1}`,
      content: [
        "This is an important concept to understand",
        "It helps us learn more about our topic",
        "Remember to ask questions if you're curious"
      ],
      imagePrompt: "Educational illustration with bright colors and learning symbols"
    });
  }

  // Generate images for each slide
  const slidesWithImages = await Promise.all(
    selectedSlides.map(async (slide: Slide) => {
      try {
        const imageDataUri = await generateImage(slide.imagePrompt);
        return { ...slide, imageDataUri };
      } catch (error) {
        console.error('Error generating image:', error);
        return slide;
      }
    })
  );

  return { slides: slidesWithImages };
};

const generateImage = async (prompt: string): Promise<string> => {
  try {
    // Using a simple canvas-based placeholder image generator
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) throw new Error('Cannot get canvas context');
    
    // Create a colorful gradient background
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'];
    const color1 = colors[Math.floor(Math.random() * colors.length)];
    const color2 = colors[Math.floor(Math.random() * colors.length)];
    
    gradient.addColorStop(0, color1);
    gradient.addColorStop(1, color2);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add some shapes for visual interest
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(
        Math.random() * canvas.width,
        Math.random() * canvas.height,
        Math.random() * 50 + 20,
        0,
        2 * Math.PI
      );
      ctx.fill();
    }
    
    // Add text
    ctx.fillStyle = 'white';
    ctx.font = '20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Educational Image', canvas.width / 2, canvas.height / 2);
    ctx.font = '14px Arial';
    ctx.fillText(prompt.substring(0, 30) + '...', canvas.width / 2, canvas.height / 2 + 30);
    
    return canvas.toDataURL();
  } catch (error) {
    console.error('Error generating image:', error);
    throw error;
  }
};

// Form validation
const validateForm = (data: FormData): string[] => {
  const errors: string[] = [];
  
  if (!data.lessonContext || data.lessonContext.length < 20) {
    errors.push('Please enter at least 20 characters for the lesson context.');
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
    <div className="fixed inset-0 bg-white z-50 flex flex-col">
      <div className="flex-grow relative">
        <Carousel currentIndex={currentSlide} onIndexChange={setCurrentSlide}>
          <CarouselContent currentIndex={currentSlide}>
            {slides.map((slide, index) => (
              <CarouselItem key={index}>
                <div className="w-full h-screen p-8">
                  <Card className="w-full h-full flex flex-col overflow-hidden">
                    <div className="flex-grow p-6 flex flex-col md:flex-row items-center gap-6">
                      <div className="md:w-1/2 w-full h-full relative bg-gray-100 rounded-lg overflow-hidden">
                        {slide.imageDataUri ? (
                          <img 
                            src={slide.imageDataUri} 
                            alt={slide.title} 
                            className="w-full h-full object-contain p-2"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full text-gray-500">
                            <p>No image generated</p>
                          </div>
                        )}
                      </div>
                      <div className="md:w-1/2 w-full h-full flex flex-col space-y-4">
                        <div className="bg-blue-50 border-l-4 border-blue-600 p-3 rounded-r-lg">
                          <h3 className="text-3xl font-bold text-blue-600">
                            {index + 1}. {slide.title}
                          </h3>
                        </div>
                        <ul className="list-disc pl-5 space-y-2 text-lg text-gray-700 flex-grow">
                          {slide.content.map((point, i) => (
                            <li key={i}>{point}</li>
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
          <CarouselPrevious onClick={prevSlide} disabled={currentSlide === 0} />
          <CarouselNext onClick={nextSlide} disabled={currentSlide === slides.length - 1} />
        </Carousel>
      </div>
      <div className="bg-gray-50 p-4 flex justify-center items-center gap-4 border-t">
        <p className="text-sm text-gray-600">Slide {currentSlide + 1} of {slides.length}</p>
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
  const [currentSlide, setCurrentSlide] = useState(0);
  const { toast, ToastContainer } = useToast();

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

  const nextSlide = () => {
    if (result && currentSlide < result.slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  if (isPresenting && result) {
    return <PresentationView slides={result.slides} onExit={() => setIsPresenting(false)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <ToastContainer />
      <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">PPT Generator</h1>
          <p className="text-gray-600">Turn your lesson context into an engaging presentation.</p>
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
                      <Select
                        value={formData.ageGroup}
                        onChange={(value) => setFormData({...formData, ageGroup: value})}
                      >
                        <option value="5-7">5-7 years</option>
                        <option value="8-10">8-10 years</option>
                        <option value="11-13">11-13 years</option>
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
                    <Sparkles className="h-10 w-10 animate-pulse text-blue-600" />
                    <p className="mt-4 text-gray-600">Creating your presentation...</p>
                    <p className="text-sm text-gray-500">(This may take a moment)</p>
                  </div>
                ) : result ? (
                  <Carousel currentIndex={currentSlide} onIndexChange={setCurrentSlide}>
                    <CarouselContent currentIndex={currentSlide}>
                      {result.slides.map((slide, index) => (
                        <CarouselItem key={index}>
                          <div className="p-1">
                            <Card className="h-[50vh] flex flex-col overflow-hidden">
                              <div className="flex-grow p-6 flex flex-col md:flex-row items-center gap-6">
                                <div className="md:w-1/2 w-full h-full relative bg-gray-100 rounded-lg overflow-hidden">
                                  {slide.imageDataUri ? (
                                    <img 
                                      src={slide.imageDataUri} 
                                      alt={slide.title} 
                                      className="w-full h-full object-contain p-2"
                                    />
                                  ) : (
                                    <div className="flex items-center justify-center h-full text-gray-500">
                                      <p>No image generated</p>
                                    </div>
                                  )}
                                </div>
                                <div className="md:w-1/2 w-full h-full flex flex-col space-y-4">
                                  <div className="bg-blue-50 border-l-4 border-blue-600 p-3 rounded-r-lg">
                                    <h3 className="text-xl font-bold text-blue-600">
                                      {index + 1}. {slide.title}
                                    </h3>
                                  </div>
                                  <ul className="list-disc pl-5 space-y-2 text-sm md:text-base text-gray-700 flex-grow">
                                    {slide.content.map((point, i) => (
                                      <li key={i}>{point}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </Card>
                          </div>
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                    <CarouselPrevious onClick={prevSlide} disabled={currentSlide === 0} />
                    <CarouselNext onClick={nextSlide} disabled={currentSlide === result.slides.length - 1} />
                  </Carousel>
                ) : (
                  <div className="flex h-[40vh] flex-col items-center justify-center text-center text-gray-500">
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
    </div>
  );
}