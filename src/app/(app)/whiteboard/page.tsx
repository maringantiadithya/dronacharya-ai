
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
import { convertHandwritingToText } from '@/ai/flows/convert-handwriting-to-text';
import { getWhiteboardHelp, type GetWhiteboardHelpOutput } from '@/ai/flows/get-whiteboard-help';
import { analyzeWhiteboardForMistakes, type AnalyzeWhiteboardForMistakesOutput } from '@/ai/flows/analyze-whiteboard-for-mistakes';
import { detectEmotionFromImage, type DetectEmotionOutput } from '@/ai/flows/detect-emotion-from-image';
import { generateQuizFromContext } from '@/ai/flows/generate-quiz-from-context';
import { Camera, PlayCircle, MonitorStop, Loader2, Lightbulb, ClipboardCheck, HelpCircle, AlertCircle, Eye, Activity, Pen, Eraser, Undo, Redo, Image as ImageIcon, Check, UserX } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';


type AnalysisResult = AnalyzeWhiteboardForMistakesOutput;
type HelpResult = GetWhiteboardHelpOutput;

const colors = ['#000000', '#ef4444', '#3b82f6', '#22c55e', '#f97316'];

const BOREDOM_EMOTIONS = ['bored', 'tired', 'sad', 'neutral'];
const ENGAGEMENT_EMOTIONS = ['happy', 'surprised', 'focused'];
const BOREDOM_THRESHOLD = 3; // 3 consecutive bored detections to trigger quiz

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

  const [emotionResult, setEmotionResult] = useState<DetectEmotionOutput | null>(null);
  const [boredomCount, setBoredomCount] = useState(0);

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
        
        if (history.length === 0 && canvas.width > 0 && canvas.height > 0) {
          // Fill with white background initially
          contextRef.current.fillStyle = 'white';
          contextRef.current.fillRect(0, 0, canvas.width, canvas.height);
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
      context.lineWidth = 20;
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
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            redrawCanvas();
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
    setBoredomCount(0);
    setEmotionResult(null);
  }
  
  const getCanvasImageData = (): string => {
    const canvas = canvasRef.current;
    if (!canvas) return '';

    // Fix: Check if canvas has a valid size before proceeding
    if (canvas.width === 0 || canvas.height === 0) {
      toast({
        variant: 'destructive',
        title: 'Whiteboard Not Ready',
        description: 'The whiteboard is still loading. Please try again in a moment.',
      });
      return '';
    }

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');

    if (tempCtx) {
        // Draw a white background first
        tempCtx.fillStyle = 'white';
        tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        // Then draw the existing canvas content on top of it
        tempCtx.drawImage(canvas, 0, 0);
    }
    
    return tempCanvas.toDataURL('image/png');
  };
  
  const handleGenerateQuiz = useCallback(async () => {
    const handwritingImage = getCanvasImageData();
    if (!handwritingImage) {
      // getCanvasImageData will show a toast if there's an issue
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
          description: 'The AI could not read any text. Please write clearly before generating a quiz.',
        });
        setIsGeneratingQuiz(false);
        return;
      }

      const { quiz } = await generateQuizFromContext({ lessonContext: lessonContent });
      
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
  }, [router, toast]);

  const handleAnalyze = useCallback(async (isAuto: boolean = false) => {
    const handwritingImage = getCanvasImageData();
    if (!handwritingImage) {
      if (!isAuto) {
         // getCanvasImageData will show a toast if there's an issue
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

      const analysisData = await analyzeWhiteboardForMistakes({ whiteboardContent: text });
      
      if (analysisData.mistakes && analysisData.mistakes.length > 0) {
        setMistakeAlert(analysisData);
      } else {
        setMistakeAlert(null);
      }

      if(!isAuto) {
        setAnalysisResult(analysisData);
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
        // getCanvasImageData will show a toast if there's an issue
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

      const helpData = await getWhiteboardHelp({ whiteboardContent: text });
      setHelpResult(helpData);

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
    if (boredomCount >= BOREDOM_THRESHOLD && !isGeneratingQuiz) {
      toast({
        title: 'Disengagement Detected!',
        description: 'Students seem bored. Generating a quiz to re-engage them.',
      });
      handleGenerateQuiz();
      setBoredomCount(0); // Reset after triggering
    }
  }, [boredomCount, isGeneratingQuiz, handleGenerateQuiz, toast]);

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
            const result = await detectEmotionFromImage({ imageDataUri });
            setEmotionResult(result);

            if (BOREDOM_EMOTIONS.includes(result.emotion) && result.confidence > 0.6) {
                setBoredomCount(prev => prev + 1);
            } else if (ENGAGEMENT_EMOTIONS.includes(result.emotion)) {
                setBoredomCount(prev => Math.max(0, prev - 2)); // Recover faster
            } else {
                setBoredomCount(prev => Math.max(0, prev - 1));
            }

          } catch (error) {
            console.error('Error analyzing engagement:', error);
          }
        }
      }
      setIsProcessing(false);
    };

    if (isSessionActive && hasCameraPermission) {
      captureAndAnalyzeEngagement();
      engagementInterval = setInterval(captureAndAnalyzeEngagement, 30000); // Analyze every 30 seconds
    }
    
    return () => {
      if (engagementInterval) {
        clearInterval(engagementInterval);
      }
    };
  }, [isSessionActive, hasCameraPermission, isProcessing]);


  useEffect(() => {
    let analysisInterval: NodeJS.Timeout | undefined = undefined;

    if (isSessionActive) {
      analysisInterval = setInterval(() => handleAnalyze(true), 120000); // Analyze every 2 minutes
    }
    
    return () => {
      if (analysisInterval) {
        clearInterval(analysisInterval);
      }
    };
  }, [isSessionActive, handleAnalyze]);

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
              className="absolute w-full h-full touch-none"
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

            {(isAnalyzing || isGettingHelp) && (
                <div className="flex items-center justify-center p-4">
                    <Loader2 className="h-6 w-6 animate-spin text-primary"/>
                </div>
            )}
            
            {analysisResult && (
              <div className="space-y-2">
                 <h4 className="font-semibold text-sm">Analysis Result:</h4>
                 {analysisResult.mistakes && analysisResult.mistakes.length > 0 ? (
                    <Carousel className="w-full">
                      <CarouselContent>
                        {analysisResult.mistakes.map((mistake, index) => (
                           <CarouselItem key={index}>
                              <Card className="p-4 bg-background">
                                <CardTitle className="text-base flex items-center gap-2 mb-2">
                                  <Badge variant="destructive">{mistake.title}</Badge>
                                </CardTitle>
                                <div className="text-xs space-y-3">
                                  <p><span className="font-semibold">Error:</span> <i className="font-mono">{mistake.error}</i></p>
                                  <p><span className="font-semibold">Correction:</span> <i className="font-mono text-green-600">{mistake.correction}</i></p>
                                  <p className="text-muted-foreground">{mistake.explanation}</p>
                                </div>
                              </Card>
                           </CarouselItem>
                        ))}
                      </CarouselContent>
                      <CarouselPrevious className="-left-3" />
                      <CarouselNext className="-right-3" />
                    </Carousel>
                 ) : (
                    <Alert>
                        <AlertCircle className="h-4 w-4"/>
                        <AlertTitle>No Mistakes Found!</AlertTitle>
                        <AlertDescription>The content appears to be correct.</AlertDescription>
                    </Alert>
                 )}
              </div>
            )}
            
            {helpResult && (
               <div className="space-y-2">
                 <h4 className="font-semibold text-sm">Here's some help:</h4>
                 <Carousel className="w-full">
                   <CarouselContent>
                     {helpResult.steps.map((step, index) => (
                       <CarouselItem key={index}>
                         <Card className="p-4 bg-background">
                           <CardTitle className="text-base font-semibold mb-2">{index + 1}. {step.title}</CardTitle>
                           <p className="text-xs text-muted-foreground">{step.description}</p>
                         </Card>
                       </CarouselItem>
                     ))}
                   </CarouselContent>
                   <CarouselPrevious className="-left-3" />
                   <CarouselNext className="-right-3" />
                 </Carousel>
               </div>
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
            
            <Card className="p-4 space-y-3">
                <CardTitle className="text-base flex items-center gap-2">
                    <Activity className="size-5" />
                    <span>Emotion & Engagement</span>
                </CardTitle>
                {isSessionActive ? (
                  emotionResult ? (
                      <div className="space-y-3">
                          <div className="flex items-center justify-between text-sm">
                              <span className="font-medium">Detected Emotion:</span>
                              <Badge variant={BOREDOM_EMOTIONS.includes(emotionResult.emotion) ? 'destructive' : 'secondary'}>
                                {emotionResult.emotion} ({Math.round(emotionResult.confidence * 100)}%)
                              </Badge>
                          </div>
                          <div className="space-y-1">
                              <Label className="text-sm flex items-center gap-2"><UserX className="size-4"/> Boredom Level</Label>
                              <Progress value={(boredomCount / BOREDOM_THRESHOLD) * 100} />
                          </div>
                      </div>
                  ): (
                      <div className="flex items-center justify-center py-4">
                          <Loader2 className="h-6 w-6 animate-spin text-primary"/>
                      </div>
                  )
                ): (
                    <p className="text-sm text-muted-foreground text-center py-4">Start a session to analyze engagement.</p>
                )}
            </Card>

            <Button className="w-full" onClick={handleGenerateQuiz} disabled={isGeneratingQuiz}>
              {isGeneratingQuiz ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Lightbulb className="mr-2 h-4 w-4" />}
              Manual Quiz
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
                            <p><Badge variant="destructive">{m.title}</Badge></p>
                            <p className="mt-2"><span className="font-semibold">Error:</span> <i className="font-mono">{m.error}</i></p>
                            <p className="mt-1"><span className="font-semibold">Correction:</span> <i className="font-mono text-green-600">{m.correction}</i></p>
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
