
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlayCircle, MonitorStop, Loader2, Users, Activity, Eye, BarChart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { detectStudentEngagement, type DetectStudentEngagementOutput } from '@/ai/flows/detect-student-engagement';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function EngagementMonitorPage() {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoCaptureCanvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [engagementResult, setEngagementResult] = useState<DetectStudentEngagementOutput | null>(null);

  const getCameraPermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setHasCameraPermission(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      return stream;
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description: 'Please enable camera permissions in your browser settings to use this feature.',
      });
      return null;
    }
  }, [toast]);

  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
  }, []);
  
  const handleStartSession = async () => {
    const stream = await getCameraPermission();
    if(stream) {
      setIsSessionActive(true);
    }
  };

  const handleStopSession = () => {
    setIsSessionActive(false);
    stopCamera();
  };
  
  // Effect for handling the analysis interval
  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    
    const captureAndAnalyze = async () => {
        if (isProcessing) return;
        
        const video = videoRef.current;
        const canvas = videoCaptureCanvasRef.current;
        
        if (video && canvas && video.readyState >= 3 && video.videoWidth > 0) {
            setIsProcessing(true);
            const context = canvas.getContext('2d');
            if (context) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                const imageDataUri = canvas.toDataURL('image/jpeg');

                try {
                    const result = await detectStudentEngagement({ imageDataUri });
                    setEngagementResult(result);
                } catch (error) {
                    console.error("Engagement analysis failed:", error);
                    toast({
                        variant: 'destructive',
                        title: 'Analysis Failed',
                        description: 'Could not analyze the current frame.'
                    })
                }
            }
            setIsProcessing(false);
        }
    };

    if (isSessionActive && hasCameraPermission) {
      // Run immediately and then set interval
      captureAndAnalyze();
      interval = setInterval(captureAndAnalyze, 30000); // Analyze every 30 seconds
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isSessionActive, hasCameraPermission, isProcessing, toast]);

  // Cleanup effect to stop camera when component unmounts
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);


  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
       <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Student Engagement Monitor
        </h1>
        <p className="text-muted-foreground">
          Use AI to get real-time insights into student engagement.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Live Camera Feed</CardTitle>
                    <CardDescription>The AI will analyze this feed to detect engagement levels.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="relative aspect-video w-full rounded-md border bg-muted">
                        <video
                            ref={videoRef}
                            className="h-full w-full rounded-md object-cover"
                            autoPlay
                            muted
                            playsInline
                        />
                        <canvas ref={videoCaptureCanvasRef} className="hidden" />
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
                        {!isSessionActive && hasCameraPermission !== false && (
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                <Users className="h-16 w-16 text-white/50" />
                            </div>
                        )}
                    </div>
                </CardContent>
                 <CardFooter>
                    {isSessionActive ? (
                        <Button variant="destructive" className="w-full" onClick={handleStopSession}>
                            <MonitorStop className="mr-2 h-4 w-4" />
                            Stop Session
                        </Button>
                    ) : (
                        <Button className="w-full" onClick={handleStartSession}>
                            <PlayCircle className="mr-2 h-4 w-4" />
                            Start Session
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </div>

        <div className="lg:col-span-1">
            <Card className="sticky top-20">
                <CardHeader>
                    <CardTitle>Engagement Analysis</CardTitle>
                    <CardDescription>Results from the AI analysis will appear here.</CardDescription>
                </CardHeader>
                <CardContent>
                   {isProcessing && (
                     <div className="flex items-center justify-center h-48">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                     </div>
                   )}
                   {!isProcessing && engagementResult ? (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <Label>Overall Status</Label>
                                <Badge variant={engagementResult.engagementStatus === 'Low' ? 'destructive' : 'secondary'}>{engagementResult.engagementStatus}</Badge>
                            </div>
                             <div className="space-y-1">
                                <Label className="text-sm">Confidence</Label>
                                <Progress value={engagementResult.confidenceScore * 100} />
                            </div>
                        </div>
                        <Separator />
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2"><Activity className="size-4"/> AI Summary</Label>
                            <p className="text-sm text-muted-foreground italic">"{engagementResult.analysis}"</p>
                        </div>
                        {engagementResult.observedBehaviors.length > 0 && (
                            <>
                             <Separator />
                            <div className="space-y-2">
                                <Label className="flex items-center gap-2"><Eye className="size-4"/> Observed Behaviors</Label>
                                <div className="space-y-1 max-h-32 overflow-y-auto">
                                {engagementResult.observedBehaviors.map((b, i) => (
                                    <p key={i} className="text-xs text-muted-foreground bg-slate-50 dark:bg-slate-800/50 p-1.5 rounded-sm">- {b.behavior}</p>
                                ))}
                                </div>
                            </div>
                            </>
                        )}
                    </div>
                   ) : (
                     <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
                        <BarChart className="size-10 mb-4" />
                        <p className="font-semibold">No analysis data yet.</p>
                        <p className="text-sm">Start a session to begin monitoring.</p>
                     </div>
                   )}
                </CardContent>
            </Card>
        </div>

      </div>
    </div>
  );
}
