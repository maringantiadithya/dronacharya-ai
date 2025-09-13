
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { lessons as defaultLessons, type Lesson } from '@/lib/lessons-data';
import { ArrowRight, Wifi, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

const LESSONS_STORAGE_KEY = 'dronacharya-lessons';
const OFFLINE_MODE_KEY = 'dronacharya-offline-mode';

export default function LessonsPage() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [isOffline, setIsOffline] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // This effect runs on the client-side
    const storedLessonsRaw = localStorage.getItem(LESSONS_STORAGE_KEY);
    let allLessons: Lesson[];

    if (storedLessonsRaw) {
      // If lessons are in storage, parse them
      allLessons = JSON.parse(storedLessonsRaw);
    } else {
      // If not, seed the default lessons into storage
      allLessons = defaultLessons;
      if (typeof window !== 'undefined') {
        localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify(defaultLessons));
      }
    }
    
    // Also, get any custom lessons and add them to the list
    const customLessons = JSON.parse(localStorage.getItem('customLessons') || '[]');
    // We show custom lessons first
    setLessons([...customLessons, ...allLessons]);
    
    // Get offline status from storage
    const storedOfflineStatus = localStorage.getItem(OFFLINE_MODE_KEY) === 'true';
    setIsOffline(storedOfflineStatus);

  }, []);

  const handleOfflineToggle = (checked: boolean) => {
    setIsOffline(checked);
    localStorage.setItem(OFFLINE_MODE_KEY, String(checked));
    toast({
      title: checked ? 'Offline Mode Activated' : 'Online Mode Restored',
      description: checked
        ? 'The app is now simulating an offline environment.'
        : 'The app is back in online mode.',
    });
  };

  const subjects = [...new Set(lessons.map((lesson) => lesson.subject))];

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">
            Interactive Lessons
          </h1>
          <p className="text-muted-foreground">
            Explore structured, visually-rich lessons across various subjects.
          </p>
        </div>
        <div className="flex items-center space-x-2 rounded-lg border p-3">
          {isOffline ? <WifiOff className="text-destructive" /> : <Wifi className="text-green-500" />}
          <Label htmlFor="offline-mode" className="font-medium">
            {isOffline ? 'Offline Mode' : 'Online Mode'}
          </Label>
          <Switch id="offline-mode" checked={isOffline} onCheckedChange={handleOfflineToggle} />
        </div>
      </div>


      <div className="space-y-12">
        {subjects.map((subject) => (
          <section key={subject}>
            <h2 className="text-2xl font-bold font-headline mb-4 pb-2 border-b">
              {subject}
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {lessons
                .filter((lesson) => lesson.subject === subject)
                .map((lesson) => (
                  <Card key={lesson.slug} className="flex flex-col h-full transform-gpu transition-all duration-200 ease-in-out hover:-translate-y-1 hover:shadow-xl">
                    <CardHeader>
                      <div className="relative aspect-video w-full mb-4">
                        <Image
                          src={lesson.imageUrl}
                          alt={lesson.title}
                          fill
                          className="rounded-lg object-cover"
                          data-ai-hint={lesson.imageAiHint}
                        />
                      </div>
                      <CardTitle>{lesson.title}</CardTitle>
                      <CardDescription>{lesson.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                       <div className="flex flex-wrap gap-2">
                            {lesson.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                       </div>
                    </CardContent>
                    <CardFooter>
                       <Button asChild className="w-full">
                         <Link href={`/lessons/${lesson.slug}`}>
                            Start Lesson <ArrowRight className="ml-2"/>
                         </Link>
                       </Button>
                    </CardFooter>
                  </Card>
                ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
