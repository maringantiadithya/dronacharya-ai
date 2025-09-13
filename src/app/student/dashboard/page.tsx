
'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { UploadCloud, File as FileIcon, Loader2, BookCheck, AlertCircle, XCircle, CheckCircle, Languages } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { gradeAssignment, type GradeAssignmentInput, type GradeAssignmentOutput } from '@/ai/flows/grade-assignment';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { format } from 'date-fns';

const formSchema = z.object({
  studentName: z.string().min(2, 'Name is required.'),
  studentId: z.string().min(1, 'Student ID is required.'),
  teacherId: z.string().min(1, 'Please select a teacher.'),
  assignmentContext: z.string().min(10, 'Please provide some context for the assignment.'),
  file: z.any().refine((files) => files?.[0]?.size > 0, 'Please upload a file.'),
});

type FormValues = z.infer<typeof formSchema>;

type Teacher = { id: string, name: string, email: string };

type GradedSubmission = {
  studentName: string;
  studentId: string;
  assignmentContext: string;
  submittedAt: string;
  gradingResult: GradeAssignmentOutput;
};

const LANGUAGE_STORAGE_KEY = 'user-preferred-language';

function fileToDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function StudentDashboardPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [gradedAssignments, setGradedAssignments] = useState<GradedSubmission[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const { toast } = useToast();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        studentName: '',
        studentId: '',
        teacherId: '',
        assignmentContext: '',
        file: undefined
    }
  });
  
  useEffect(() => {
    const storedTeachers = JSON.parse(localStorage.getItem('teachers') || '[]');
    setTeachers(storedTeachers);
    
    const preferredLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY) || 'English';
    setSelectedLanguage(preferredLanguage);
  }, []);

  const studentId = form.watch('studentId');

  const fetchGradedAssignments = useCallback(() => {
    if (studentId) {
      const gradedKey = `gradedAssignments_${studentId}`;
      const storedGraded = JSON.parse(localStorage.getItem(gradedKey) || '[]');
      setGradedAssignments(storedGraded.reverse()); // Show newest first
    } else {
      setGradedAssignments([]);
    }
  }, [studentId]);
  
  useEffect(() => {
    fetchGradedAssignments();
    const interval = setInterval(fetchGradedAssignments, 5000); // Poll for new grades
    return () => clearInterval(interval);
  }, [fetchGradedAssignments]);


  const fileRef = form.register('file');

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    
    try {
        const fileDataUri = await fileToDataUri(data.file[0]);

        const gradingInput: GradeAssignmentInput = {
            studentName: data.studentName,
            studentId: data.studentId,
            assignmentContext: data.assignmentContext,
            fileDataUri: fileDataUri,
        };
        
        const gradingResult = await gradeAssignment(gradingInput);
        
        // Save submission to local storage for the teacher's portal
        const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
        const newSubmission = {
            ...data,
            file: undefined, // Don't store the file itself
            submittedAt: new Date().toISOString(),
            gradingResult,
        };
        submissions.push(newSubmission);
        localStorage.setItem('submissions', JSON.stringify(submissions));

        toast({
            title: 'Assignment Submitted!',
            description: 'Your assignment has been graded by the AI and sent for teacher review.',
        });
        
        // Immediately refresh the graded assignments list for the student
        fetchGradedAssignments();
        form.reset();

    } catch (error) {
        console.error("Submission failed", error);
        toast({
            variant: 'destructive',
            title: 'Submission Failed',
            description: 'There was an error submitting your assignment. Please try again.',
        });
    } finally {
        setIsLoading(false);
    }
  };
  
  const handleLanguageChange = (language: string) => {
    setSelectedLanguage(language);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    // Dispatch a custom event to notify other components on the same page
    window.dispatchEvent(new CustomEvent('languageChange'));
    toast({
        title: 'Language Updated',
        description: `Your preferred language has been set to ${language}.`,
    })
  }

  const currentFile = form.watch('file')?.[0];

  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8 space-y-8">
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">
            Student Portal
          </h1>
          <p className="text-muted-foreground">
            Welcome! Here you can submit your assignments and view your grades.
          </p>
        </div>
        <div className="flex items-center gap-2">
            <Languages className="h-5 w-5 text-muted-foreground"/>
            <Select value={selectedLanguage} onValueChange={handleLanguageChange}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="English">English</SelectItem>
                <SelectItem value="Hindi">Hindi</SelectItem>
                <SelectItem value="Punjabi">Punjabi</SelectItem>
                <SelectItem value="Tamil">Tamil</SelectItem>
                <SelectItem value="Bengali">Bengali</SelectItem>
                <SelectItem value="Telugu">Telugu</SelectItem>
              </SelectContent>
            </Select>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Submit Assignment</CardTitle>
              <CardDescription>
                Fill out the details below and upload your assignment file.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="studentName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Jane Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="studentId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Student ID</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 12345" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="teacherId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teacher</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value || ''}>
                        <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select your teacher" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {teachers.map(teacher => (
                                <SelectItem key={teacher.id} value={teacher.id}>
                                    {teacher.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                     </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="assignmentContext"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assignment Context</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., 'History essay on the American Revolution', 'Math homework for Chapter 5', etc."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="file"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assignment File</FormLabel>
                    <FormControl>
                      <div
                        className="relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted"
                      >
                        <Input
                          type="file"
                          className="absolute w-full h-full opacity-0 cursor-pointer"
                          {...fileRef}
                        />
                         {currentFile?.name ? (
                            <div className="text-center text-primary">
                                <FileIcon className="mx-auto h-12 w-12" />
                                <p className="mt-2 font-semibold">{currentFile.name}</p>
                                <p className="text-xs text-muted-foreground">{Math.round(currentFile.size / 1024)} KB</p>
                            </div>
                         ) : (
                            <div className="text-center text-muted-foreground">
                                <UploadCloud className="mx-auto h-12 w-12" />
                                <p className="mt-2 font-semibold">Drag & Drop or Click to Upload</p>
                                <p className="text-xs">PDF, TXT, JPG, PNG</p>
                            </div>
                         )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? 'Submitting & Grading...' : 'Submit Assignment'}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </Form>

      <Separator />

      <div className="space-y-4">
        <div className="space-y-1">
             <h2 className="text-2xl font-bold font-headline">Your Graded Assignments</h2>
             <p className="text-muted-foreground">Enter your Student ID above to see your graded work.</p>
        </div>
        {gradedAssignments.length > 0 ? (
            <div className="space-y-6">
                {gradedAssignments.map((sub, index) => (
                    <Card key={index} className="overflow-hidden">
                        <CardHeader>
                            <div className="flex flex-wrap justify-between items-start gap-4">
                                <div>
                                    <CardTitle>{sub.assignmentContext}</CardTitle>
                                    <CardDescription>
                                        Submitted on {format(new Date(sub.submittedAt), "PPP")}
                                    </CardDescription>
                                </div>
                                <Badge className="text-lg py-1 px-4 whitespace-nowrap">{sub.gradingResult.grade}</Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                             <div>
                                <h3 className="font-semibold mb-2 text-base">Teacher's Feedback</h3>
                                <div className="p-4 bg-muted rounded-md text-sm text-muted-foreground">
                                    <p className="leading-relaxed">{sub.gradingResult.feedback}</p>
                                </div>
                             </div>

                             {sub.gradingResult.mistakes.length > 0 && (
                                 <div>
                                    <h3 className="font-semibold mb-3 text-base">Detailed Analysis</h3>
                                     <div className="space-y-4">
                                        {sub.gradingResult.mistakes.map((mistake, mistakeIndex) => (
                                            <Card key={mistakeIndex} className="bg-card">
                                                <CardHeader>
                                                    <div className="flex items-start gap-3">
                                                        <div className="flex-shrink-0 mt-1">
                                                            <XCircle className="size-5 text-destructive"/>
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold">Mistake Found</p>
                                                            <p className="text-sm font-mono text-destructive">{mistake.error}</p>
                                                        </div>
                                                    </div>
                                                </CardHeader>
                                                <CardContent className="space-y-4 pl-11">
                                                    <div>
                                                        <div className="flex items-start gap-3">
                                                           <div className="flex-shrink-0 mt-1">
                                                                <CheckCircle className="size-5 text-green-600"/>
                                                            </div>
                                                            <div>
                                                                <p className="font-semibold">Suggested Correction</p>
                                                                <p className="text-sm font-mono text-green-700 dark:text-green-400">{mistake.correction}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                     <div>
                                                        <p className="text-sm font-semibold mb-1">Explanation</p>
                                                        <p className="text-sm text-muted-foreground">{mistake.explanation}</p>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ))}
                                     </div>
                                 </div>
                             )}

                        </CardContent>
                    </Card>
                ))}
            </div>
        ) : (
             <Card className="flex flex-col items-center justify-center text-center text-muted-foreground p-12 border-2 border-dashed">
                <BookCheck className="size-12 mb-4" />
                <h3 className="text-lg font-semibold">No Graded Assignments Found</h3>
                <p>Once your teacher posts your grade, it will appear here.</p>
            </Card>
        )}
      </div>

    </div>
  );
}
