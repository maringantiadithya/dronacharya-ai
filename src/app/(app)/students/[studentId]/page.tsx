
'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import type { Student } from '@/lib/types';
import type { GradeAssignmentOutput } from '@/ai/flows/grade-assignment';
import { mockStudents } from '../mock-data'; // Using mock data for student info
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { format } from 'date-fns';
import { Separator } from '@/components/ui/separator';
import { AlertCircle, FileText } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

type Submission = {
  studentName: string;
  studentId: string;
  assignmentContext: string;
  submittedAt: string;
  gradingResult: GradeAssignmentOutput;
};

export default function StudentPortalPage() {
  const params = useParams();
  const studentId = params.studentId as string;

  const [student, setStudent] = useState<Student | null>(null);
  const [gradedAssignments, setGradedAssignments] = useState<Submission[]>([]);

  useEffect(() => {
    // In a real app, you'd fetch student data. Here we use mock data.
    const foundStudent = mockStudents.find((s) => s.userId === studentId);
    setStudent(foundStudent || null);

    // Fetch graded assignments from localStorage
    const gradedKey = `gradedAssignments_${studentId}`;
    const storedGraded = JSON.parse(
      localStorage.getItem(gradedKey) || '[]'
    ) as Submission[];
    // Show newest first
    setGradedAssignments(storedGraded.reverse());
  }, [studentId]);

  if (!student) {
    return (
      <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8 text-center">
        <h1 className="text-2xl font-bold">Student Not Found</h1>
        <p className="text-muted-foreground">
          The requested student profile could not be located.
        </p>
         <Button asChild variant="link">
            <Link href="/students">Return to Student List</Link>
        </Button>
      </div>
    );
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8 space-y-8">
      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <Avatar className="h-16 w-16 text-xl">
            <AvatarFallback className="bg-primary/20 text-primary font-bold">{getInitials(student.name)}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-3xl font-bold font-headline">{student.name}</CardTitle>
            <CardDescription className="flex items-center gap-4">
              <span>{student.email}</span>
              <Badge
                variant={student.status === 'Active' ? 'default' : 'secondary'}
                className={
                  student.status === 'Active'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
                    : ''
                }
              >
                {student.status}
              </Badge>
            </CardDescription>
          </div>
        </CardHeader>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Graded Assignments</CardTitle>
            <CardDescription>Review your grades and feedback from the teacher.</CardDescription>
        </CardHeader>
        <CardContent>
            {gradedAssignments.length > 0 ? (
                <Accordion type="single" collapsible className="w-full">
                    {gradedAssignments.map((item, index) => (
                        <AccordionItem value={`item-${index}`} key={index}>
                            <AccordionTrigger>
                                <div className="flex justify-between items-center w-full pr-4">
                                    <div>
                                        <p className="font-semibold">{item.assignmentContext}</p>
                                        <p className="text-sm text-muted-foreground">Graded on {format(new Date(item.submittedAt), 'PPP')}</p>
                                    </div>
                                    <Badge className="text-lg">{item.gradingResult.grade}</Badge>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="p-4 bg-muted/50 rounded-md">
                               <div className="space-y-6">
                                    <div>
                                        <h4 className="font-semibold mb-2">Teacher's Feedback</h4>
                                        <p className="text-sm text-muted-foreground italic">"{item.gradingResult.feedback}"</p>
                                    </div>
                                    
                                    <Separator />

                                    <div>
                                        <h4 className="font-semibold mb-2">Detailed Analysis</h4>
                                        {item.gradingResult.mistakes.length > 0 ? (
                                            <div className="space-y-4">
                                                {item.gradingResult.mistakes.map((mistake, m_index) => (
                                                    <Card key={m_index} className="bg-card">
                                                        <CardHeader>
                                                            <div className="flex items-center gap-3">
                                                                <Badge variant="destructive">Mistake #{m_index + 1}</Badge>
                                                                <div className="font-mono text-sm text-destructive">{mistake.error}</div>
                                                            </div>
                                                        </CardHeader>
                                                        <CardContent className="space-y-3">
                                                            <div>
                                                                <div className="text-sm font-semibold mb-1">Suggested Correction</div>
                                                                <div className="p-3 rounded-md bg-green-50 border border-green-200 dark:bg-green-900/20 dark:border-green-800">
                                                                    <p className="font-mono text-sm text-green-800 dark:text-green-300">{mistake.correction}</p>
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <div className="text-sm font-semibold mb-1">Explanation</div>
                                                                <p className="text-sm text-muted-foreground">{mistake.explanation}</p>
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                ))}
                                            </div>
                                        ) : (
                                            <Alert>
                                                <AlertCircle className="h-4 w-4"/>
                                                <AlertTitle>Excellent Work!</AlertTitle>
                                                <AlertDescription>
                                                    No specific mistakes were found in this submission.
                                                </AlertDescription>
                                            </Alert>
                                        )}
                                    </div>
                               </div>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            ) : (
                 <div className="flex flex-col items-center justify-center text-center text-muted-foreground p-12 border-2 border-dashed rounded-lg">
                    <FileText className="size-12 mb-4" />
                    <h3 className="text-lg font-semibold">No Graded Assignments</h3>
                    <p>When your assignments are graded, they will appear here.</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
