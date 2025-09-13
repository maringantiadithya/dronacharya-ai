
'use client';

import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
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
import { detectStudentEngagement, DetectStudentEngagementOutput } from '@/ai/flows/detect-student-engagement';
import { convertHandwritingToText } from '@/ai/flows/convert-handwriting-to-text';
import { generateQuizFromEngagement } from '@/ai/flows/generate-quiz-from-engagement';
import { getWhiteboardHelp } from '@/ai/flows/get-whiteboard-help';
import { analyzeWhiteboardForMistakes, type AnalyzeWhiteboardForMistakesOutput } from '@/ai/flows/analyze-whiteboard-for-mistakes';
import { Camera, PlayCircle, MonitorStop, Loader2, Lightbulb, ClipboardCheck, HelpCircle, AlertCircle, Eye, Activity, Pen, Eraser, Undo, Redo, Image as ImageIcon, Check } from 'lucide-react';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

type EngagementStatus = 'High' | 'Medium' | 'Low' | 'Undetermined';

const ENGAGEMENT_COLORS: { [key in EngagementStatus]: string } = {
  High: 'hsl(var(--chart-2))',
  Medium: 'hsl(var(--chart-4))',
  Low: 'hsl(var(--chart-5))',
  'Undetermined': 'hsl(var(--muted))',
};

type AnalysisResult = {
  text?: string;
  mistakes?: AnalyzeWhiteboardForMistakesOutput['mistakes'];
}

type HelpResult = {
    text?: string;
    explanation?: string;
}

const colors = ['#000000', '#ef4444', '#3b82f6', '#22c55e', '#f97316'];

export default function WhiteboardPage() {
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [color, setColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(2);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const [isSessionActive, setIsSessionActive] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(
    null
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [mistakeAlert, setMistakeAlert] = useState<AnalysisResult | null>(null);
  const [isMistakeDialogOpen, setIsMistakeDialogOpen] = useState(false);


  const [isGettingHelp, setIsGettingHelp] = useState(false);
  const [helpResult, setHelpResult] = useState<HelpResult | null>(null);

  const [engagementResult, setEngagementResult] = useState<DetectStudentEngagementOutput | null>(null);
  const [engagementData, setEngagementData] = useState<
    { status: EngagementStatus; count: number; fill: string }[]
  >([
    { status: 'High', count: 0, fill: ENGAGEMENT_COLORS['High'] },
    { status: 'Medium', count: 0, fill: ENGAGEMENT_COLORS['Medium'] },
    { status: 'Low', count: 0, fill: ENGAGEMENT_COLORS['Low'] },
    { status: 'Undetermined', count: 1, fill: ENGAGEMENT_COLORS['Undetermined'] },
  ]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const videoCaptureCanvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const saveToHistory = useCallback(() => {
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (!canvas || !context) return;
    
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(imageData);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (!canvas || !context) return;
    
    if (history[historyIndex]) {
        context.putImageData(history[historyIndex], 0, 0);
    } else {
        context.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [history, historyIndex]);

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      const imageData = history[historyIndex - 1];
      contextRef.current?.putImageData(imageData, 0, 0);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      const imageData = history[historyIndex + 1];
      contextRef.current?.putImageData(imageData, 0, 0);
    }
  };

  useEffect(() => {
    setIsMounted(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
  
    contextRef.current = canvas.getContext('2d', { willReadFrequently: true });
  
    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent && contextRef.current) {
        const tempImageData = (canvas.width > 0 && canvas.height > 0)
          ? contextRef.current.getImageData(0, 0, canvas.width, canvas.height)
          : null;
  
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
  
        if (tempImageData) {
          contextRef.current.putImageData(tempImageData, 0, 0);
        }
        
        // Save the initial blank state only once, after the canvas has dimensions
        if (history.length === 0 && canvas.width > 0 && canvas.height > 0) {
          const initialImageData = contextRef.current.getImageData(0, 0, canvas.width, canvas.height);
          setHistory([initialImageData]);
          setHistoryIndex(0);
        }
        redrawCanvas();
      }
    };
  
    const resizeObserver = new ResizeObserver(resizeCanvas);
  
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
      resizeCanvas();
    }
  
    return () => {
      if (canvas.parentElement) {
        resizeObserver.unobserve(canvas.parentElement);
      }
    };
  }, [isMounted, redrawCanvas, history.length]);
  
  const startDrawing = ({ nativeEvent }: { nativeEvent: MouseEvent | TouchEvent }) => {
    const context = contextRef.current;
    if (!context) return;
    
    const { offsetX, offsetY } = getCoordinates(nativeEvent);
    context.beginPath();
    context.moveTo(offsetX, offsetY);
    setIsDrawing(true);
    
    if (tool === 'pen') {
      context.globalCompositeOperation = 'source-over';
      context.strokeStyle = color;
      context.lineWidth = lineWidth;
    } else { // Eraser
      context.globalCompositeOperation = 'destination-out';
      context.lineWidth = 20; // Eraser size
    }
  };

  const stopDrawing = () => {
    contextRef.current?.closePath();
    if(isDrawing) {
      saveToHistory();
    }
    setIsDrawing(false);
  };

  const draw = ({ nativeEvent }: { nativeEvent: MouseEvent | TouchEvent }) => {
    if (!isDrawing) return;
    const { offsetX, offsetY } = getCoordinates(nativeEvent);
    contextRef.current?.lineTo(offsetX, offsetY);
    contextRef.current?.stroke();
  };
  
  const getCoordinates = (event: MouseEvent | TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return {offsetX: 0, offsetY: 0};
    const rect = canvas.getBoundingClientRect();

    if (event instanceof MouseEvent) {
      return { offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
    }
    if (event instanceof TouchEvent && event.touches[0]) {
      return { offsetX: event.touches[0].clientX - rect.left, offsetY: event.touches[0].clientY - rect.top };
    }
    return {offsetX: 0, offsetY: 0};
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (!file || !canvas || !context) return;

    if (canvas.width === 0 || canvas.height === 0) {
      toast({
        variant: 'destructive',
        title: 'Canvas Not Ready',
        description: 'Please wait a moment for the whiteboard to load before adding an image.',
      });
      e.target.value = ''; // Clear the input
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            redrawCanvas(); // Ensure current drawing is on canvas
            context.drawImage(img, 50, 50, img.width / 2, img.height / 2);
            saveToHistory();
        };
        img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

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
  
  const getCanvasImageData = (): string => {
    const canvas = canvasRef.current;
    if (!canvas) return '';

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');

    if (tempCtx) {
        tempCtx.fillStyle = 'white';
        tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        tempCtx.drawImage(canvas, 0, 0);
    }
    
    return tempCanvas.toDataURL('image/png');
  };
  
  const handleGenerateQuiz = async () => {
    const dominantEngagement = engagementData.reduce(
      (max, current) => (current.count > max.count ? current : max),
      engagementData[0]
    ).status;

    const handwritingImage = getCanvasImageData();
    if (!handwritingImage) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not find whiteboard content.',
      });
      return;
    }

    setIsGeneratingQuiz(true);
    try {
      const { text: lessonContent } = await convertHandwritingToText({
        handwritingImage,
      });

      if (!lessonContent.trim()) {
         toast({
          variant: 'destructive',
          title: 'Empty Whiteboard',
          description: 'The AI could not read any text. Please write clearly.',
        });
        setIsGeneratingQuiz(false);
        return;
      }

      const engagementLevelForQuiz = {
        'High': 'Active',
        'Medium': 'Active',
        'Low': 'Bored',
        'Undetermined': 'Not Engaged',
      }[dominantEngagement] as 'Active' | 'Bored' | 'Playing' | 'Not Engaged';


      const { quiz } = await generateQuizFromEngagement({
        lessonContent,
        engagementLevel: engagementLevelForQuiz,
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

  const handleAnalyze = useCallback(async (isAuto: boolean = false) => {
    const handwritingImage = getCanvasImageData();
    if (!handwritingImage) {
      if (!isAuto) {
         toast({
            title: 'Empty Whiteboard',
            description: 'Please write something on the whiteboard to analyze.',
          });
      }
      return;
    }

    if(!isAuto) {
        setIsAnalyzing(true);
        setAnalysisResult(null);
        setHelpResult(null);
    }

    try {
      const { text } = await convertHandwritingToText({ handwritingImage });
      
      if (!text.trim()) {
        if (!isAuto) {
          toast({
            title: 'Empty Whiteboard',
            description: 'The AI could not read any text. Please write clearly.',
          });
        }
        if(!isAuto) setIsAnalyzing(false);
        return;
      }

      const { mistakes } = await analyzeWhiteboardForMistakes({ whiteboardContent: text });
      
      if (mistakes && mistakes.length > 0) {
        setMistakeAlert({ text, mistakes });
      } else {
        setMistakeAlert(null);
      }

      if(!isAuto) {
        setAnalysisResult({ text, mistakes });
      }

    } catch (error) {
      console.error('Error analyzing whiteboard:', error);
       if (!isAuto) {
          toast({
            variant: 'destructive',
            title: 'Analysis Failed',
            description: 'Could not read or analyze the text from the whiteboard.',
          });
       }
    } finally {
      if(!isAuto) setIsAnalyzing(false);
    }
  }, [toast]);

  const handleGetHelp = async () => {
    const handwritingImage = getCanvasImageData();
    if (!handwritingImage) {
        toast({
          title: 'Empty Whiteboard',
          description: 'Please write something on the whiteboard to get help.',
        });
        return;
    }
    setIsGettingHelp(true);
    setHelpResult(null);
    setAnalysisResult(null);

    try {
      const { text } = await convertHandwritingToText({ handwritingImage });

      if (!text.trim()) {
        toast({
          title: 'Empty Whiteboard',
          description: 'The AI could not read any text. Please write clearly.',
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
  
  const updateEngagementData = useCallback((newStatus: EngagementStatus) => {
    setEngagementData((prevData) => {
      const newData = [...prevData];
      const statusIndex = newData.findIndex((d) => d.status === newStatus);
      if (statusIndex !== -1) {
        newData[statusIndex] = {
          ...newData[statusIndex],
          count: newData[statusIndex].count + 1,
        };
      }
      if (newData.every(d => d.count === 0)) {
        const notEngagedIndex = newData.findIndex(d => d.status === 'Undetermined');
        if (notEngagedIndex !== -1) {
          newData[notEngagedIndex].count = 1;
        }
      }
      return newData;
    });
  }, []);

  useEffect(() => {
    let engagementInterval: NodeJS.Timeout | undefined = undefined;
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
            setEngagementResult(result);
            updateEngagementData(result.engagementStatus);
          } catch (error) {
            console.error('Error analyzing engagement:', error);
          }
        }
      }
      setIsProcessing(false);
    };

    if (isSessionActive && hasCameraPermission) {
      // Run once immediately, then set the interval
      captureAndAnalyzeEngagement();
      engagementInterval = setInterval(captureAndAnalyzeEngagement, 5000); // Analyze every 5 seconds
    }
    
    return () => {
      if (engagementInterval) {
        clearInterval(engagementInterval);
      }
    };
  }, [isSessionActive, hasCameraPermission, isProcessing, updateEngagementData]);

  useEffect(() => {
    let analysisInterval: NodeJS.Timeout | undefined = undefined;

    if (isSessionActive) {
      analysisInterval = setInterval(() => handleAnalyze(true), 30000);
    }
    
    return () => {
      if (analysisInterval) {
        clearInterval(analysisInterval);
      }
    };
  }, [isSessionActive, handleAnalyze]);

  const chartData = useMemo(() => engagementData.filter(d => d.count > 0), [engagementData]);

  const chartConfig = useMemo(() => {
    const total = engagementData.reduce((sum, d) => sum + d.count, 0) || 1;
    return engagementData.reduce((acc, item) => {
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
  
  return (
    <>
    <div className="grid h-[calc(100vh-3.5rem)] grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-9 p-4 flex flex-col">
        <Card className="flex-grow flex flex-col border-0 shadow-none relative">
          <CardHeader className="absolute top-2 left-1/2 -translate-x-1/2 z-10 p-0">
             <div className="flex items-center gap-2 p-2 rounded-lg bg-background/80 backdrop-blur-sm border shadow-md">
                <Button variant={tool === 'pen' ? 'secondary' : 'ghost'} size="icon" onClick={() => setTool('pen')}>
                    <Pen className="size-5" />
                </Button>
                <Button variant={tool === 'eraser' ? 'secondary' : 'ghost'} size="icon" onClick={() => setTool('eraser')}>
                    <Eraser className="size-5" />
                </Button>
                <Separator orientation="vertical" className="h-8 mx-1" />
                {colors.map(c => (
                    <button key={c} onClick={() => setColor(c)} className="size-8 rounded-full border-2" style={{ backgroundColor: c, borderColor: color === c ? 'hsl(var(--primary))' : 'transparent' }}>
                       {color === c && <Check className="size-5 text-white stroke-[3px]" />}
                    </button>
                ))}
                <Separator orientation="vertical" className="h-8 mx-1" />
                <Button variant="ghost" size="icon" onClick={handleUndo} disabled={historyIndex <= 0}>
                    <Undo className="size-5" />
                </Button>
                <Button variant="ghost" size="icon" onClick={handleRedo} disabled={historyIndex >= history.length - 1}>
                    <Redo className="size-5" />
                </Button>
                 <Separator orientation="vertical" className="h-8 mx-1" />
                 <Button variant="ghost" size="icon" onClick={() => imageInputRef.current?.click()}>
                    <ImageIcon className="size-5" />
                </Button>
                <input type="file" ref={imageInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
             </div>
          </CardHeader>
          <CardContent className="flex-grow p-0 relative rounded-lg border">
            <canvas 
              ref={canvasRef} 
              className="absolute w-full h-full touch-none bg-white"
              onMouseDown={startDrawing}
              onMouseUp={stopDrawing}
              onMouseMove={draw}
              onMouseOut={stopDrawing}
              onTouchStart={startDrawing}
              onTouchEnd={stopDrawing}
              onTouchMove={draw}
            />
          </CardContent>
          {mistakeAlert && (
            <Alert variant="destructive" className="absolute bottom-4 left-4 max-w-sm shadow-lg">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Mistake Found!</AlertTitle>
                <AlertDescription>
                    The AI detected a potential mistake on the whiteboard.
                    <Button variant="outline" size="sm" className="ml-4" onClick={() => setIsMistakeDialogOpen(true)}>
                        <Eye className="mr-2 h-4 w-4" />
                        Show Me
                    </Button>
                </AlertDescription>
            </Alert>
          )}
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
                <Button variant="outline" className="w-full" onClick={() => handleAnalyze(false)} disabled={isAnalyzing || isGettingHelp}>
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
                                        <span><Badge variant="destructive">Mistake</Badge> <span className="italic">"{m.error}"</span></span>
                                        <p className="mt-1"><span><Badge variant="secondary">Correction</Badge> <span className="italic">"{m.correction}"</span></span></p>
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

             <Card className="p-4 space-y-3">
                <CardTitle className="text-base flex items-center gap-2">
                    <Activity className="size-5" />
                    <span>Engagement Analysis</span>
                </CardTitle>
                {engagementResult ? (
                    <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                            <span className="font-medium">Status:</span>
                            <Badge variant={engagementResult.engagementStatus === 'Low' ? 'destructive' : 'secondary'}>{engagementResult.engagementStatus}</Badge>
                        </div>
                        <div className="space-y-1">
                            <Label className="text-sm">Confidence</Label>
                            <Progress value={engagementResult.confidenceScore * 100} />
                        </div>
                        <p className="text-xs text-muted-foreground pt-1">{engagementResult.analysis}</p>
                        
                        {engagementResult.observedBehaviors.length > 0 && (
                            <div className="space-y-2">
                                <p className="font-medium text-sm">Observed Behaviors:</p>
                                <div className="space-y-1">
                                {engagementResult.observedBehaviors.map((b, i) => (
                                    <p key={i} className="text-xs text-muted-foreground"> - {b.behavior}</p>
                                ))}
                                </div>
                            </div>
                        )}
                    </div>
                ): (
                    <p className="text-sm text-muted-foreground text-center py-4">Start a session to see engagement analysis.</p>
                )}
             </Card>
            <Button className="w-full" onClick={handleGenerateQuiz} disabled={isGeneratingQuiz || !isSessionActive}>
              {isGeneratingQuiz ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Lightbulb className="mr-2 h-4 w-4" />}
              Generate Quiz
            </Button>
            
          </CardContent>
        </Card>
      </div>
    </div>
    <Dialog open={isMistakeDialogOpen} onOpenChange={setIsMistakeDialogOpen}>
        <DialogContent className="max-w-2xl">
            <DialogHeader>
                <DialogTitle>Mistake Analysis</DialogTitle>
                <DialogDescription>
                    Here are the potential mistakes found on the whiteboard.
                </DialogDescription>
            </DialogHeader>
            <div className="max-h-[60vh] overflow-y-auto pr-4">
            {mistakeAlert?.mistakes && mistakeAlert.mistakes.length > 0 ? (
                 <ul className="space-y-3">
                    {mistakeAlert.mistakes.map((m, i) => (
                        <li key={i} className="text-sm border-l-2 border-destructive pl-4 py-2 bg-muted/50 rounded-r-md">
                            <p><Badge variant="destructive">Mistake</Badge> <span className="italic">"{m.error}"</span></p>
                            <p className="mt-1"><Badge variant="secondary">Correction</Badge> <span className="italic">"{m.correction}"</span></p>
                            <p className="mt-2 text-muted-foreground">{m.explanation}</p>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No mistakes to show.</p>
            )}
            </div>
        </DialogContent>
    </Dialog>
   </>
  );
}
