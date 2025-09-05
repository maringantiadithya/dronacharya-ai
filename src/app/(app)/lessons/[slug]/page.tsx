
'use client';

import { useState, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import Image from 'next/image';
import { lessons as defaultLessons, type Lesson } from '@/lib/lessons-data';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ChevronLeft, ChevronRight, X, Languages, Loader2 } from 'lucide-react';
import Link from 'next/link';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { translateText } from '@/ai/flows/translate-text';
import { useToast } from '@/hooks/use-toast';


const LESSONS_STORAGE_KEY = 'dronacharya-lessons';

export default function LessonPage() {
  const params = useParams();
  const { slug } = params;
  const [lesson, setLesson] = useState<Lesson | undefined>(undefined);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [translatedContent, setTranslatedContent] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState('Hindi');
  const [isTranslating, setIsTranslating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Load lessons from localStorage to ensure offline access
    const storedLessonsRaw = localStorage.getItem(LESSSONS_STORAGE_KEY);
    const storedLessons: Lesson[] = storedLessonsRaw ? JSON.parse(storedLessonsRaw) : defaultLessons;

    const customLessons: Lesson[] = JSON.parse(localStorage.getItem('customLessons') || '[]');
    const allLessons = [...customLessons, ...storedLessons];
    const foundLesson = allLessons.find((l) => l.slug === slug);
    
    if (foundLesson) {
      setLesson(foundLesson);
    } else {
      // Handle case where lesson is not found, maybe redirect or show a message
    }
  }, [slug]);

  const handleNext = () => {
    if (lesson && currentSlide < lesson.slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
      setTranslatedContent(null); // Clear translation on slide change
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
      setTranslatedContent(null); // Clear translation on slide change
    }
  };
  
  const handleTranslate = async () => {
    if (!lesson) return;
    
    const originalContent = lesson.slides[currentSlide].content;
    
    // If we're showing a translation, clicking again reverts to original
    if (translatedContent) {
      setTranslatedContent(null);
      return;
    }

    setIsTranslating(true);
    try {
      const result = await translateText({
        textToTranslate: originalContent,
        targetLanguage: selectedLanguage,
      });
      setTranslatedContent(result.translatedText);
    } catch (error) {
      console.error('Translation failed:', error);
      toast({
        variant: 'destructive',
        title: 'Translation Failed',
        description: 'Could not translate the text. Please check your connection.',
      });
    } finally {
      setIsTranslating(false);
    }
  };


  if (!lesson) {
    // You might want a better loading state here
    return <div>Loading...</div>;
  }

  const progress = ((currentSlide + 1) / lesson.slides.length) * 100;
  const slide = lesson.slides[currentSlide];
  const displayContent = translatedContent || slide.content;

  return (
    <div className="relative flex flex-col h-[calc(100vh-3.5rem)] bg-muted/40 p-4 sm:p-6 lg:p-8">
      <header className="flex items-center justify-between mb-4 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold font-headline tracking-tight">
            {lesson.title}
          </h1>
          <p className="text-muted-foreground">{lesson.subject}</p>
        </div>
         <div className="flex items-center gap-2">
           <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Hindi">Hindi</SelectItem>
                <SelectItem value="Punjabi">Punjabi</SelectItem>
                <SelectItem value="Tamil">Tamil</SelectItem>
                <SelectItem value="Bengali">Bengali</SelectItem>
                <SelectItem value="Telugu">Telugu</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={handleTranslate} disabled={isTranslating}>
              {isTranslating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Languages className="mr-2 h-4 w-4" />
              )}
              {translatedContent ? 'Show Original' : 'Translate'}
            </Button>
            <Button asChild variant="ghost" size="icon">
              <Link href="/lessons">
                <X className="h-6 w-6" />
                <span className="sr-only">Close Lesson</span>
              </Link>
            </Button>
        </div>
      </header>

      <div className="flex-grow flex items-center justify-center">
        <Card className="w-full max-w-5xl h-full flex flex-col">
          <CardContent className="p-6 flex-grow grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="relative w-full h-full min-h-[250px] bg-muted rounded-lg overflow-hidden">
              <Image
                src={slide.imageUrl}
                alt={slide.title}
                fill
                className="object-contain p-4"
                data-ai-hint={slide.imageAiHint}
              />
            </div>
            <div className="space-y-4">
              <h2 className="text-3xl font-bold font-headline text-primary">
                {slide.title}
              </h2>
              <p className="text-base text-muted-foreground leading-relaxed">
                {displayContent}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <footer className="mt-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <Button
              onClick={handlePrev}
              disabled={currentSlide === 0}
              variant="outline"
            >
              <ChevronLeft className="mr-2" />
              Previous
            </Button>
            <div className="text-sm text-muted-foreground">
              Slide {currentSlide + 1} of {lesson.slides.length}
            </div>
            <Button
              onClick={handleNext}
              disabled={currentSlide === lesson.slides.length - 1}
            >
              Next
              <ChevronRight className="ml-2" />
            </Button>
          </div>
          <Progress value={progress} className="w-full" />
        </div>
      </footer>
    </div>
  );
}
