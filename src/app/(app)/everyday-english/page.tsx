
'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { generateDailyEnglishTask, type GenerateDailyEnglishTaskOutput } from '@/ai/flows/generate-daily-english-task';
import { Loader2, Mic, Sparkles, Volume2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';

const ENGLISH_DAY_STORAGE_KEY = 'everydayEnglishLevel';
const LAST_TASK_DATE_KEY = 'everydayEnglishLastTaskDate';

type Task = GenerateDailyEnglishTaskOutput & {
  date: string;
};

export default function EverydayEnglishPage() {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [task, setTask] = useState<Task | null>(null);
  const [level, setLevel] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    const storedLevel = localStorage.getItem(ENGLISH_DAY_STORAGE_KEY);
    if (storedLevel) {
      setLevel(parseInt(storedLevel, 10));
    }
  }, []);

  useEffect(() => {
    const fetchTask = async () => {
      setIsLoading(true);
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      const lastTaskDate = localStorage.getItem(LAST_TASK_DATE_KEY);

      if (lastTaskDate === today) {
        // We can potentially store the task itself to avoid refetching
        toast({ title: "Daily Task", description: "You already have a task for today."});
      }

      try {
        const result = await generateDailyEnglishTask({ level });
        const newTask = { ...result, date: today };
        setTask(newTask);
        localStorage.setItem(LAST_TASK_DATE_KEY, today);
        // For now, let's increment level every time they visit. A real app might do this on successful completion.
        const nextLevel = Math.min(level + 1, 100);
        localStorage.setItem(ENGLISH_DAY_STORAGE_KEY, nextLevel.toString());
      } catch (error) {
        console.error('Failed to generate task:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not generate a new English task. Please try again later.',
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchTask();
  }, [level, toast]);
  
  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
      }
    };

    getCameraPermission();
    
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, []);

  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold font-headline tracking-tight">Everyday English Day</h1>
        <p className="text-muted-foreground">Your daily dose of English pronunciation practice.</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Today's Task</CardTitle>
            <Badge>Level: {level}</Badge>
          </div>
          <CardDescription>Listen to the phrase, then record yourself repeating it.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-48">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : task ? (
            <div className="space-y-4">
              <div className="text-center p-8 bg-muted rounded-lg">
                <p className="text-3xl font-bold font-headline text-primary">{task.content}</p>
              </div>
              <Alert>
                <Sparkles className="h-4 w-4" />
                <AlertTitle>Pronunciation Tip</AlertTitle>
                <AlertDescription>{task.pronunciationTip}</AlertDescription>
              </Alert>
            </div>
          ) : (
             <div className="flex items-center justify-center h-48">
              <p className="text-muted-foreground">No task loaded.</p>
            </div>
          )}
          
          <div className="relative aspect-video w-full rounded-md border bg-muted">
            <video ref={videoRef} className="h-full w-full rounded-md object-cover" autoPlay muted playsInline />
            {hasCameraPermission === false && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                <Alert variant="destructive">
                    <AlertTitle>Camera Access Required</AlertTitle>
                    <AlertDescription>
                    Please allow camera access to use this feature.
                    </AlertDescription>
                </Alert>
                </div>
            )}
          </div>

        </CardContent>
        <CardFooter className="flex flex-col gap-4">
            <div className="flex gap-4">
                 <Button size="lg" variant="outline" disabled={isLoading || !task}>
                    <Volume2 className="mr-2 h-5 w-5" />
                    Listen
                </Button>
                <Button size="lg" disabled={isLoading || !task} onClick={() => setIsRecording(!isRecording)}>
                    <Mic className="mr-2 h-5 w-5" />
                    {isRecording ? 'Stop Recording' : 'Record Pronunciation'}
                </Button>
            </div>
            {isRecording && <p className="text-sm text-primary animate-pulse">Recording in progress...</p>}
        </CardFooter>
      </Card>
    </div>
  );
}
