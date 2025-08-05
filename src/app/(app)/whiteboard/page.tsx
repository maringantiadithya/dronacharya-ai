
'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { detectStudentEngagement } from '@/ai/flows/detect-student-engagement';
import { convertHandwritingToText } from '@/ai/flows/convert-handwriting-to-text';
import { generateQuizFromEngagement } from '@/ai/flows/generate-quiz-from-engagement';
import { getWhiteboardHelp } from '@/ai/flows/get-whiteboard-help';
import { analyzeWhiteboardForMistakes, type AnalyzeWhiteboardForMistakesOutput } from '@/ai/flows/analyze-whiteboard-for-mistakes';
import { Camera, PlayCircle, MonitorStop, Loader2, Lightbulb, ClipboardCheck, HelpCircle, AlertCircle, Pencil, Eraser, MousePointer, Move, ArrowUpRight, Type, StickyNote, Undo, Redo, Trash2, Copy, MoreVertical, Square, Circle as CircleIcon, Triangle, Diamond, Hexagon, Minus, Star, Cloud, Heart, CheckSquare, XSquare, ArrowLeft, ArrowUp, ArrowDown, ArrowRight, Slash, PencilRuler, Expand } from 'lucide-react';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import { PieChart, Pie, Cell } from 'recharts';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

type EngagementStatus = 'Active' | 'Bored' | 'Playing' | 'Not Engaged';

const ENGAGEMENT_COLORS: { [key in EngagementStatus]: string } = {
  Active: 'hsl(var(--chart-2))',
  Bored: 'hsl(var(--chart-4))',
  Playing: 'hsl(var(--chart-5))',
  'Not Engaged': 'hsl(var(--muted))',
};

type AnalysisResult = {
  text?: string;
  mistakes?: AnalyzeWhiteboardForMistakesOutput['mistakes'];
}

type HelpResult = {
    text?: string;
    explanation?: string;
}

export default function WhiteboardPage() {
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);

  const [isSessionActive, setIsSessionActive] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(
    null
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  const [isGettingHelp, setIsGettingHelp] = useState(false);
  const [helpResult, setHelpResult] = useState<HelpResult | null>(null);


  const [engagementStatus, setEngagementStatus] = useState<EngagementStatus>(
    'Not Engaged'
  );
  const [engagementData, setEngagementData] = useState<
    { status: EngagementStatus; count: number; fill: string }[]
  >([
    { status: 'Active', count: 0, fill: ENGAGEMENT_COLORS['Active'] },
    { status: 'Bored', count: 1, fill: ENGAGEMENT_COLORS['Bored'] },
    { status: 'Playing', count: 0, fill: ENGAGEMENT_COLORS['Playing'] },
    { status: 'Not Engaged', count: 0, fill: ENGAGEMENT_COLORS['Not Engaged'] },
  ]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const videoCaptureCanvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const getCanvasContext = () => {
    const canvas = canvasRef.current;
    return canvas?.getContext('2d');
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = getCanvasContext();
    if (context) {
      context.fillStyle = 'white';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = 'black';
      context.lineWidth = 2;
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
        x: clientX - rect.left,
        y: clientY - rect.top,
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

    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      if (canvas && canvas.parentElement) {
        const currentDrawing = getCanvasContext()?.getImageData(
          0,
          0,
          canvas.width,
          canvas.height
        );
        canvas.width = canvas.parentElement.offsetWidth;
        canvas.height = canvas.parentElement.offsetHeight;
        const ctx = getCanvasContext();
        if (ctx) {
          ctx.fillStyle = 'white';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.strokeStyle = 'black';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          if (currentDrawing) {
            ctx.putImageData(currentDrawing, 0, 0);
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
      if (canvas?.parentElement) {
        resizeObserver.unobserve(canvas.parentElement);
      }
      canvas?.removeEventListener('mousedown', startDrawing);
      canvas?.removeEventListener('mousemove', draw);
      canvas?.removeEventListener('mouseup', stopDrawing);
      canvas?.removeEventListener('mouseout', stopDrawing);
      canvas?.removeEventListener('touchstart', startDrawing);
      canvas?.removeEventListener('touchmove', draw);
      canvas?.removeEventListener('touchend', stopDrawing);
    };
  }, [isMounted]);

  const startCamera = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        streamRef.current = stream;
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } else {
        setHasCameraPermission(false);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description:
          'Please enable camera permissions in your browser settings to use this feature.',
      });
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setHasCameraPermission(null);
  };

  const handleStartSession = () => {
    setIsSessionActive(true);
    startCamera();
  };

  const handleStopSession = () => {
    setIsSessionActive(false);
    stopCamera();
  }
  
  const handleGenerateQuiz = async () => {
    const dominantEngagement = engagementData.reduce(
      (max, current) => (current.count > max.count ? current : max),
      engagementData[0]
    ).status;

    if (!canvasRef.current) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not find whiteboard content.',
      });
      return;
    }

    setIsGeneratingQuiz(true);
    try {
      const handwritingImage = canvasRef.current.toDataURL('image/png');
      const { text: lessonContent } = await convertHandwritingToText({
        handwritingImage,
      });

      if (!lessonContent.trim()) {
         toast({
          variant: 'destructive',
          title: 'Empty Whiteboard',
          description: 'Please write something on the whiteboard before generating a quiz.',
        });
        setIsGeneratingQuiz(false);
        return;
      }

      const { quiz } = await generateQuizFromEngagement({
        lessonContent,
        engagementLevel: dominantEngagement,
      });
      
      localStorage.setItem('generatedQuiz', JSON.stringify(quiz));
      localStorage.setItem('lessonContent', lessonContent);
      
      router.push('/quiz');
    } catch (error) {
      console.error('Error generating quiz:', error);
      toast({
        variant: 'destructive',
        title: 'Quiz Generation Failed',
        description: 'An error occurred while creating the quiz. Please try again.',
      });
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleAnalyze = async () => {
    if (!canvasRef.current) return;
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setHelpResult(null);

    try {
      const handwritingImage = canvasRef.current.toDataURL('image/png');
      const { text } = await convertHandwritingToText({ handwritingImage });
      
      if (!text.trim()) {
        toast({
          title: 'Empty Whiteboard',
          description: 'Please write something on the whiteboard to analyze.',
        });
        setIsAnalyzing(false);
        return;
      }

      const { mistakes } = await analyzeWhiteboardForMistakes({ whiteboardContent: text });
      setAnalysisResult({ text, mistakes });

    } catch (error) {
      console.error('Error analyzing whiteboard:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not read or analyze the text from the whiteboard.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGetHelp = async () => {
    if (!canvasRef.current) return;
    setIsGettingHelp(true);
    setHelpResult(null);
    setAnalysisResult(null);

    try {
      const handwritingImage = canvasRef.current.toDataURL('image/png');
      const { text } = await convertHandwritingToText({ handwritingImage });

      if (!text.trim()) {
        toast({
          title: 'Empty Whiteboard',
          description: 'Please write something on the whiteboard to get help.',
        });
        setIsGettingHelp(false);
        return;
      }

      const { explanation } = await getWhiteboardHelp({ whiteboardContent: text });
      setHelpResult({ text, explanation });

    } catch (error) {
        console.error('Error getting help:', error);
        toast({
            variant: 'destructive',
            title: 'Failed to get help',
            description: 'Could not process the request for help.',
        });
    } finally {
        setIsGettingHelp(false);
    }
  }
  
  useEffect(() => {
    let interval: NodeJS.Timeout | undefined = undefined;
    const captureAndAnalyzeEngagement = async () => {
      if (isProcessing) return;
      setIsProcessing(true);
      const video = videoRef.current;
      const canvas = videoCaptureCanvasRef.current;

      if (
        video &&
        canvas &&
        video.readyState >= 3 &&
        video.videoWidth > 0 &&
        video.videoHeight > 0
      ) {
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
          }
        }
      }
      setIsProcessing(false);
    };

    if (isSessionActive && hasCameraPermission) {
      interval = setInterval(captureAndAnalyzeEngagement, 5000);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isSessionActive, hasCameraPermission, isProcessing]);

  const updateEngagementData = (newStatus: EngagementStatus) => {
    setEngagementData((prevData) => {
      const newData = [...prevData];
      const total = newData.reduce((sum, d) => sum + d.count, 0);

      newData.forEach(d => d.count = 0);
      
      const statusIndex = newData.findIndex(d => d.status === newStatus);
      if(statusIndex !== -1) {
        newData[statusIndex].count = (newData[statusIndex].count * total + 1) / (total + 1);
      }

      return prevData.map(d => ({
        ...d,
        count: d.status === newStatus ? 1 : d.count > 0 ? d.count : 0.01,
      }));
    });
  };

  const chartData = useMemo(() => engagementData.filter(d => d.count > 0), [engagementData]);

  const chartConfig = useMemo(() => {
    return engagementData.reduce((acc, item) => {
      const total = engagementData.reduce((sum, d) => sum + d.count, 0);
      acc[item.status] = {
        label: `${item.status}: ${((item.count / total) * 100).toFixed(0)}%`,
        color: item.fill,
      };
      return acc;
    }, {} as any);
  }, [engagementData]);

  if (!isMounted) {
    return null;
  }
  
  const OIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12,2a10,5 0 1,0 0,20a10,5 0 1,0 0,-20" />
    </svg>
  );


  return (
    <div className="grid h-[calc(100vh-3.5rem)] grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-9 p-4 flex flex-col">
        <Card className="flex-grow flex flex-col border-0 shadow-none">
          <CardContent className="flex-grow p-0 relative rounded-lg border">
            <canvas ref={canvasRef} className="absolute w-full h-full touch-none" />
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-end gap-2">
                <div className="bg-background rounded-lg shadow-lg p-2 flex items-center gap-2 border">
                    <Button variant="ghost" size="icon"><Undo className="size-5"/></Button>
                    <Button variant="ghost" size="icon"><Redo className="size-5"/></Button>
                    <Button variant="ghost" size="icon"><Trash2 className="size-5"/></Button>
                    <Button variant="ghost" size="icon"><Copy className="size-5"/></Button>
                    <Button variant="ghost" size="icon"><MoreVertical className="size-5"/></Button>
                </div>
                 <div className="bg-background rounded-lg shadow-lg p-1 flex items-center border">
                    <ToggleGroup type="single" defaultValue='select' className="flex items-center">
                        <ToggleGroupItem value="select" aria-label="Select" className="p-2 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground">
                            <MousePointer className="size-5" />
                        </ToggleGroupItem>
                        <ToggleGroupItem value="pan" aria-label="Pan" className="p-2 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground">
                            <Move className="size-5" />
                        </ToggleGroupItem>
                         <ToggleGroupItem value="pencil" aria-label="Pencil" className="p-2 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground">
                            <Pencil className="size-5" />
                        </ToggleGroupItem>
                        <ToggleGroupItem value="eraser" aria-label="Eraser" className="p-2 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground">
                            <Eraser className="size-5" />
                        </ToggleGroupItem>
                         <ToggleGroupItem value="line" aria-label="Line" className="p-2 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground">
                            <ArrowUpRight className="size-5" />
                        </ToggleGroupItem>
                         <ToggleGroupItem value="text" aria-label="Text" className="p-2 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground">
                            <Type className="size-5" />
                        </ToggleGroupItem>
                         <ToggleGroupItem value="note" aria-label="Sticky Note" className="p-2 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground">
                            <StickyNote className="size-5" />
                        </ToggleGroupItem>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="ghost" className="p-2 h-auto">
                                    <svg width="20" height="20" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m6 9l6 6l6-6"/></svg>
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="p-1 w-auto" side="top" align="start">
                               <div className="grid grid-cols-4 gap-1">
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><StickyNote className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><svg width="20" height="20" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 8h.01M3 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zm5 2l3-3l4 4l4-5l2 3v9a2 2 0 0 1-2 2H6a1 1 0 0 1-1-1z"/></svg></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><Square className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><CircleIcon className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><Triangle className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><Diamond className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><Hexagon className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><OIcon className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><Minus className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><Star className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><Cloud className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><Heart className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><CheckSquare className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><XSquare className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><ArrowLeft className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><ArrowUp className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><ArrowDown className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><ArrowRight className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><Slash className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><PencilRuler className="size-5"/></Button>
                                    <Button variant="ghost" size="icon" className="w-10 h-10"><Expand className="size-5"/></Button>
                                </div>
                            </PopoverContent>
                        </Popover>
                    </ToggleGroup>
                 </div>
                 <div className="bg-background rounded-lg shadow-lg p-1 flex items-center border">
                     <Button variant="ghost" className="p-2 h-auto">
                        <svg width="24" height="24" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0-6 0"/><path d="M17.657 16.657L13.414 20.9a2 2 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z"/></g></svg>
                     </Button>
                 </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-3 bg-slate-50/50 dark:bg-slate-900/20 p-4 flex flex-col h-full overflow-y-auto">
        <Card className="flex-grow h-full">
          <CardHeader>
            <div className="flex items-center gap-2">
                <Camera className="h-5 w-5" />
                <CardTitle className="text-lg">Controls</CardTitle>
            </div>
            <CardDescription>AI tools for your whiteboard session.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="font-medium text-sm">Whiteboard Tools</p>
              <div className="flex gap-2">
                <Button variant="outline" className="w-full" onClick={handleAnalyze} disabled={isAnalyzing || isGettingHelp}>
                   {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ClipboardCheck className="mr-2 h-4 w-4" />}
                  Analyze
                </Button>
                <Button variant="outline" className="w-full" onClick={handleGetHelp} disabled={isGettingHelp || isAnalyzing}>
                   {isGettingHelp ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <HelpCircle className="mr-2 h-4 w-4" />}
                   Help Me
                </Button>
              </div>
            </div>

            {isAnalyzing && (
                <div className="flex items-center justify-center p-4">
                    <Loader2 className="h-6 w-6 animate-spin text-primary"/>
                </div>
            )}
            {analysisResult && (
              <Card>
                <CardContent className="p-4 space-y-4">
                    <div>
                        <h4 className="font-semibold mb-2">Analysis Result:</h4>
                        {analysisResult.mistakes && analysisResult.mistakes.length > 0 ? (
                             <ul className="space-y-3">
                                {analysisResult.mistakes.map((m, i) => (
                                    <li key={i} className="text-sm border-l-2 border-destructive pl-3">
                                        <p><Badge variant="destructive">Mistake</Badge> <span className="italic">"{m.error}"</span></p>
                                        <p className="mt-1"><Badge variant="secondary">Correction</Badge> <span className="italic">"{m.correction}"</span></p>
                                        <p className="mt-2 text-muted-foreground">{m.explanation}</p>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <Alert>
                                <AlertCircle className="h-4 w-4"/>
                                <AlertTitle>No Mistakes Found!</AlertTitle>
                                <AlertDescription>
                                    The content on the whiteboard appears to be correct.
                                </AlertDescription>
                            </Alert>
                        )}
                    </div>
                </CardContent>
              </Card>
            )}

            {isGettingHelp && (
                 <div className="flex items-center justify-center p-4">
                    <Loader2 className="h-6 w-6 animate-spin text-primary"/>
                </div>
            )}
            {helpResult && (
              <Card>
                <CardContent className="p-4 space-y-4">
                   <div>
                        <h4 className="font-semibold mb-2">Here's some help:</h4>
                        {helpResult.explanation && (
                            <p className="text-sm whitespace-pre-wrap leading-relaxed">{helpResult.explanation}</p>
                        )}
                    </div>
                </CardContent>
              </Card>
            )}

            <Separator />
            <div className="relative aspect-video w-full rounded-md border bg-muted">
              <video
                ref={videoRef}
                className="h-full w-full rounded-md object-cover"
                autoPlay
                muted
                playsInline
              />
              <canvas ref={videoCaptureCanvasRef} className="hidden" />
               {!isSessionActive && hasCameraPermission !== false && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                    <div className="text-center">
                        <p className="text-sm text-muted-foreground">Session is not active.</p>
                    </div>
                </div>
                )}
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

            {isSessionActive ? (
                <Button variant="destructive" className="w-full" onClick={handleStopSession} disabled={isGeneratingQuiz}>
                  <MonitorStop className="mr-2 h-4 w-4" />
                  Stop Session
                </Button>
            ) : (
                <Button className="w-full" onClick={handleStartSession} disabled={isGeneratingQuiz}>
                    <PlayCircle className="mr-2 h-4 w-4" />
                    Start Session
                </Button>
            )}
            
             <ChartContainer
                config={chartConfig}
                className="mx-auto aspect-square h-[200px]"
              >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie data={chartData} dataKey="count" nameKey="status" innerRadius={60} outerRadius={80} strokeWidth={5}>
                  {chartData.map((entry) => (
                    <Cell key={`cell-${entry.status}`} fill={entry.fill} />
                  ))}
                </Pie>
                 <ChartLegend content={<ChartLegendContent nameKey="status" />} className="-mt-4" />
              </PieChart>
            </ChartContainer>

             <Alert>
                <AlertTitle className="text-center">1 Student Detected</AlertTitle>
                <AlertDescription className="text-center">
                    The single student visible in the image appears {engagementStatus.toLowerCase()}.
                </AlertDescription>
            </Alert>
            <Button className="w-full" onClick={handleGenerateQuiz} disabled={isGeneratingQuiz || !isSessionActive}>
              {isGeneratingQuiz ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Lightbulb className="mr-2 h-4 w-4" />}
              Generate Quiz
            </Button>
            
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
