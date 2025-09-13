
'use client';

import { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import type { GradeAssignmentOutput } from '@/ai/flows/grade-assignment';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { FileText, User, ChevronsRight, Pencil, AlertCircle, Save, X, Send } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

type Submission = {
  studentName: string;
  studentId: string;
  assignmentContext: string;
  submittedAt: string;
  gradingResult: GradeAssignmentOutput;
};

export default function AssignmentGraderPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    // We reverse it to show the newest submissions first
    const storedSubmissions = JSON.parse(
      localStorage.getItem('submissions') || '[]'
    );
    setSubmissions(storedSubmissions.reverse());
  }, []);
  
  const handleOpenDialog = (submission: Submission) => {
    setSelectedSubmission(submission);
    setIsDialogOpen(true);
  }

  const handleUpdateSubmission = (updatedSubmission: Submission) => {
    // When a submission is updated, we update it in the main list and save back to localStorage
    const updatedSubmissions = submissions.map(sub => 
        sub.studentId === updatedSubmission.studentId && sub.submittedAt === updatedSubmission.submittedAt 
        ? updatedSubmission 
        : sub
    );
    setSubmissions(updatedSubmissions);
    // Reverse again before saving to keep the original order in storage
    localStorage.setItem('submissions', JSON.stringify(updatedSubmissions.reverse()));
    setSelectedSubmission(updatedSubmission);
  };

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Assignment Grader
        </h1>
        <p className="text-muted-foreground">
          Review, grade, and provide feedback on student submissions.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Submission Queue</CardTitle>
          <CardDescription>
            Assignments submitted by students and graded by AI are ready for your review.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {submissions.length > 0 ? (
            <div className="space-y-4">
              {submissions.map((sub, index) => (
                <div key={index} className="flex flex-wrap items-center justify-between gap-4 rounded-md border p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex items-center gap-3">
                        <AvatarIcon studentName={sub.studentName} />
                        <div>
                            <p className="font-semibold">{sub.studentName}</p>
                            <p className="text-sm text-muted-foreground">ID: {sub.studentId}</p>
                        </div>
                    </div>
                    <div className="hidden sm:block">
                        <ChevronsRight className="text-muted-foreground" />
                    </div>
                    <div>
                        <p className="font-medium">{sub.assignmentContext}</p>
                        <p className="text-sm text-muted-foreground">
                            Submitted {formatDistanceToNow(new Date(sub.submittedAt), { addSuffix: true })}
                        </p>
                    </div>
                  </div>
                  <Button onClick={() => handleOpenDialog(sub)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Review Submission
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center text-muted-foreground p-12 border-2 border-dashed rounded-lg">
                <FileText className="size-12 mb-4" />
                <h3 className="text-lg font-semibold">No Submissions Yet</h3>
                <p>When students submit assignments, they will appear here.</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
              <DialogHeader>
              <DialogTitle>Review Assignment</DialogTitle>
              <DialogDescription>
                  AI Grade for {selectedSubmission?.studentName} - {selectedSubmission?.assignmentContext}
              </DialogDescription>
              </DialogHeader>
              <div className="flex-grow overflow-y-auto pr-6 -mr-6">
              {selectedSubmission && <ReviewContent submission={selectedSubmission} onUpdate={handleUpdateSubmission} />}
              </div>
          </DialogContent>
      </Dialog>
    </div>
  );
}

function ReviewContent({ submission, onUpdate }: { submission: Submission, onUpdate: (submission: Submission) => void }) {
    const { toast } = useToast();
    const [currentSubmission, setCurrentSubmission] = useState(submission);
    const [isEditing, setIsEditing] = useState(false);
    
    useEffect(() => {
        setCurrentSubmission(submission);
    }, [submission]);

    const handleSaveChanges = () => {
        onUpdate(currentSubmission);
        setIsEditing(false);
    }
    
    const handlePostToStudent = () => {
        // First, save any pending edits
        handleSaveChanges();
        
        // Then, update the student-specific graded assignments list
        const gradedKey = `gradedAssignments_${currentSubmission.studentId}`;
        const existingGraded = JSON.parse(localStorage.getItem(gradedKey) || '[]') as Submission[];
        
        const assignmentIndex = existingGraded.findIndex(item => item.submittedAt === currentSubmission.submittedAt);

        if (assignmentIndex > -1) {
            // If the assignment exists, update it
            existingGraded[assignmentIndex] = currentSubmission;
        } else {
            // If it doesn't exist for some reason, add it
            existingGraded.push(currentSubmission);
        }

        localStorage.setItem(gradedKey, JSON.stringify(existingGraded));

        toast({
            title: 'Feedback Posted!',
            description: `The grade and feedback for ${currentSubmission.studentName} has been posted.`,
        });
    }

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg flex justify-between items-center">
                        <span>Overall Grade</span>
                         {!isEditing && (
                             <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setIsEditing(true)}>
                                <Pencil className="h-4 w-4" />
                            </Button>
                         )}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {isEditing ? (
                        <div className="space-y-4">
                            <Input 
                                value={currentSubmission.gradingResult.grade} 
                                onChange={(e) => setCurrentSubmission(prev => ({
                                    ...prev,
                                    gradingResult: {
                                        ...prev.gradingResult,
                                        grade: e.target.value
                                    }
                                }))}
                                className="text-lg" 
                            />
                            <div className="flex gap-2">
                                <Button size="sm" onClick={handleSaveChanges}><Save className="mr-2 h-4 w-4"/>Save</Button>
                                <Button size="sm" variant="outline" onClick={() => setIsEditing(false)}><X className="mr-2 h-4 w-4"/>Cancel</Button>
                            </div>
                        </div>
                    ) : (
                        <p className="text-5xl font-bold text-primary">{currentSubmission.gradingResult.grade}</p>
                    )}
                </CardContent>
            </Card>
            <Card className="md:col-span-2">
                <CardHeader>
                    <CardTitle className="text-lg">General Feedback</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground leading-relaxed">{currentSubmission.gradingResult.feedback}</p>
                </CardContent>
            </Card>
        </div>
        
        <Separator />
        
        <div>
            <h3 className="text-xl font-semibold mb-4">Detailed Analysis</h3>
            {currentSubmission.gradingResult.mistakes.length > 0 ? (
                 <div className="space-y-4">
                    {currentSubmission.gradingResult.mistakes.map((mistake, index) => (
                        <Card key={index} className="bg-card">
                            <CardHeader>
                                <div className="flex items-center gap-3">
                                    <Badge variant="destructive">Mistake #{index + 1}</Badge>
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
            ): (
                <Alert>
                    <AlertCircle className="h-4 w-4"/>
                    <AlertTitle>Excellent Work!</AlertTitle>
                    <AlertDescription>
                        The AI did not find any specific mistakes in this submission.
                    </AlertDescription>
                </Alert>
            )}
        </div>
        <DialogFooter className="sticky bottom-0 bg-background/95 py-4 -mx-6 px-6">
            <Button onClick={handlePostToStudent}>
                <Send className="mr-2 h-4 w-4" />
                Post Feedback to Student
            </Button>
        </DialogFooter>
      </div>
    )
}

function AvatarIcon({ studentName }: {studentName: string}) {
    const initial = studentName ? studentName.charAt(0).toUpperCase() : '?';
    return (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
            <span className="text-xl font-bold">{initial}</span>
        </div>
    )
}

    