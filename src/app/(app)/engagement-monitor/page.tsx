'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { detectStudentEngagement } from '@/ai/flows/detect-student-engagement';
import { PieChart, Pie, Cell, Tooltip } from 'recharts';
import { Video } from 'lucide-react';

type EngagementStatus = 'Active' | 'Bored' | 'Playing' | 'Not Engaged';

const ENGAGEMENT_COLORS: { [key in EngagementStatus]: string } = {
  Active: 'hsl(var(--chart-2))',
  Bored: 'hsl(var(--chart-4))',
  Playing: 'hsl(var(--chart-5))',
  'Not Engaged': 'hsl(var(--muted))',
};

export default function EngagementMonitorPage() {
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [engagementStatus, setEngagementStatus] = useState<EngagementStatus>('Not Engaged');
  const [engagementData, setEngagementData] = useState<
    { status: EngagementStatus; count: number }[]
  >([
    { status: 'Active', count: 1 },
    { status: 'Bored', count: 0 },
    { status: 'Playing', count: 0 },
    { status: 'Not Engaged', count: 0 },
  ]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        console.error('Camera not supported on this browser.');
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Not Supported',
          description: 'Your browser does not support camera access.',
        });
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this feature.',
        });
      }
    };

    getCameraPermission();
  }, [toast]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (hasCameraPermission && !isProcessing) {
        captureAndAnalyze();
      }
    }, 5000); // Analyze every 5 seconds

    return () => clearInterval(interval);
  }, [hasCameraPermission, isProcessing]);

  const captureAndAnalyze = async () => {
    setIsProcessing(true);
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (video && canvas) {
      const context = canvas.getContext('2d');
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const imageDataUri = canvas.toDataURL('image/jpeg');

        try {
          const result = await detectStudentEngagement({ imageDataUri });
          setEngagementStatus(result.engagement);
          updateEngagementData(result.engagement);
        } catch (error) {
          console.error('Error analyzing engagement:', error);
          toast({
            variant: 'destructive',
            title: 'Analysis Error',
            description: 'Could not analyze the video feed.',
          });
        }
      }
    }
    setIsProcessing(false);
  };

  const updateEngagementData = (newStatus: EngagementStatus) => {
    setEngagementData((prevData) => {
        const newData = [...prevData];
        const statusIndex = newData.findIndex(item => item.status === newStatus);
        
        // For this demo, we'll just increment the new status and keep others same.
        // In a multi-student setup, you'd update based on which student's status changed.
        if (statusIndex !== -1) {
            // A simple way to show change: reset others, set current to 1
            const resetData = prevData.map(d => ({...d, count: 0}));
            const finalData = resetData.map(d => d.status === newStatus ? {...d, count: 1} : d);
            
            // A more cumulative approach:
            // const updatedData = [...prevData];
            // updatedData[statusIndex].count += 1;
            // return updatedData;
            
            // Since we only have one student, let's just show the current state.
            return finalData;
        }
        return prevData;
    });
  };

  const chartConfig = useMemo(() => {
    return engagementData.reduce((acc, item) => {
      acc[item.status] = {
        label: item.status,
        color: ENGAGEMENT_COLORS[item.status],
      };
      return acc;
    }, {} as any);
  }, [engagementData]);


  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">Engagement Monitor</h1>
        <p className="text-muted-foreground">
          AI-powered student engagement detection using your camera.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Live Camera Feed</CardTitle>
              <CardDescription>
                Your camera feed is being analyzed to detect engagement levels.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative aspect-video w-full rounded-md border bg-muted">
                <video ref={videoRef} className="h-full w-full rounded-md object-cover" autoPlay muted playsInline />
                <canvas ref={canvasRef} className="hidden" />
                 {hasCameraPermission === false && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                         <Video className="h-12 w-12 text-muted-foreground" />
                         <p className="mt-2 font-medium">Camera access is required.</p>
                         <p className="text-sm text-muted-foreground">Please grant permission to use this feature.</p>
                    </div>
                 )}
                 {isProcessing && (
                     <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <p className="text-white font-semibold">Analyzing...</p>
                     </div>
                 )}
              </div>
            </CardContent>
             <CardFooter>
                 <p className="text-sm text-muted-foreground">
                    Current detected status: <span className="font-bold" style={{color: ENGAGEMENT_COLORS[engagementStatus]}}>{engagementStatus}</span>
                 </p>
             </CardFooter>
          </Card>
        </div>
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Engagement Statistics</CardTitle>
              <CardDescription>
                A real-time overview of student engagement.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={chartConfig}
                className="mx-auto aspect-square h-[250px]"
              >
                <PieChart>
                  <Tooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                  />
                  <Pie
                    data={engagementData}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={60}
                  >
                    {engagementData.map((entry) => (
                      <Cell key={entry.status} fill={ENGAGEMENT_COLORS[entry.status]} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
            </CardContent>
            <CardFooter>
                 <ChartLegend content={<ChartLegendContent />} />
            </CardFooter>
          </Card>
        </div>
      </div>
       {hasCameraPermission === false && (
        <Alert variant="destructive" className="mt-8">
            <Video className="h-4 w-4" />
            <AlertTitle>Camera Required</AlertTitle>
            <AlertDescription>
            Camera permission is denied or not available. Please enable it in your browser settings to use the Engagement Monitor.
            </AlertDescription>
        </Alert>
       )}
    </div>
  );
}
