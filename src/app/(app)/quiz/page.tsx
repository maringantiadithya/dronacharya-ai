'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  RadioGroup,
  RadioGroupItem,
} from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle, Lightbulb } from 'lucide-react';
import type { GenerateQuizOutput } from '@/ai/flows/generate-quiz-from-engagement';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';

type QuizData = GenerateQuizOutput['quiz'];

export default function QuizPage() {
  const router = useRouter();
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [lessonContent, setLessonContent] = useState('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    const storedQuiz = localStorage.getItem('generatedQuiz');
    const storedLessonContent = localStorage.getItem('lessonContent');
    if (storedQuiz) {
      setQuiz(JSON.parse(storedQuiz));
    }
    if(storedLessonContent) {
      setLessonContent(storedLessonContent);
    }
  }, []);

  if (!quiz) {
    return (
      <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col items-center justify-center h-[50vh] text-center">
            <Lightbulb className="h-12 w-12 mb-4 text-primary animate-pulse" />
            <h1 className="text-2xl font-bold tracking-tight mb-2">No Quiz Found</h1>
            <p className="text-muted-foreground mb-4">
                Generate a quiz from the whiteboard to see it here.
            </p>
            <Button onClick={() => router.push('/whiteboard')}>Go to Whiteboard</Button>
        </div>
      </div>
    );
  }

  const handleAnswerChange = (value: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: value,
    }));
  };
  
  const handleNext = () => {
      if(currentQuestionIndex < quiz.questions.length - 1) {
          setCurrentQuestionIndex(currentQuestionIndex + 1);
      }
  }

  const handleBack = () => {
      if(currentQuestionIndex > 0) {
          setCurrentQuestionIndex(currentQuestionIndex - 1);
      }
  }

  const handleSubmit = () => {
    setIsSubmitted(true);
  };
  
  const handleRetake = () => {
      setIsSubmitted(false);
      setSelectedAnswers({});
      setCurrentQuestionIndex(0);
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const score = quiz.questions.reduce((total, question, index) => {
      return selectedAnswers[index] === question.correctAnswer ? total + 1 : total;
  }, 0);


  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-bold font-headline tracking-tight">{quiz.title}</CardTitle>
          <CardDescription>
            Based on the lesson: "{lessonContent}"
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isSubmitted ? (
            <div>
              <p className="text-sm text-muted-foreground mb-4">
                Question {currentQuestionIndex + 1} of {quiz.questions.length}
              </p>
              <h2 className="text-xl font-semibold mb-6">{currentQuestion.questionText}</h2>
              <RadioGroup
                value={selectedAnswers[currentQuestionIndex]}
                onValueChange={handleAnswerChange}
                className="space-y-4"
              >
                {currentQuestion.options.map((option, i) => (
                  <div key={i} className="flex items-center space-x-3">
                    <RadioGroupItem value={option} id={`q${currentQuestionIndex}-o${i}`} />
                    <Label htmlFor={`q${currentQuestionIndex}-o${i}`} className="text-base">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          ) : (
             <div className="space-y-6">
                <Alert className="bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-300">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <AlertTitle className="font-bold">Quiz Complete!</AlertTitle>
                    <AlertDescription>
                        You scored {score} out of {quiz.questions.length}.
                    </AlertDescription>
                </Alert>

                {quiz.questions.map((question, index) => {
                    const selected = selectedAnswers[index];
                    const isCorrect = selected === question.correctAnswer;
                    return (
                        <div key={index} className="rounded-md border p-4">
                            <p className="font-semibold">{index + 1}. {question.questionText}</p>
                            <div className="flex items-center mt-2 text-sm">
                                {isCorrect ? <CheckCircle className="h-4 w-4 mr-2 text-green-500"/> : <XCircle className="h-4 w-4 mr-2 text-red-500"/>}
                                <span className={isCorrect ? "text-green-600" : "text-red-600"}>
                                   Your answer: {selected || "Not answered"}
                                </span>
                                {!isCorrect && <span className="ml-2 text-muted-foreground">(Correct: {question.correctAnswer})</span>}
                            </div>
                        </div>
                    )
                })}
             </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
            {isSubmitted ? (
                <Button onClick={handleRetake}>Retake Quiz</Button>
            ) : (
                <>
                <Button variant="outline" onClick={handleBack} disabled={currentQuestionIndex === 0}>
                    Back
                </Button>
                {currentQuestionIndex < quiz.questions.length - 1 ? (
                    <Button onClick={handleNext}>Next</Button>
                ) : (
                    <Button onClick={handleSubmit}>Submit</Button>
                )}
                </>
            )}
        </CardFooter>
      </Card>
    </div>
  );
}
