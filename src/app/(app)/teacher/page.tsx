
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { GraduationCap, BookOpen, PenSquare } from 'lucide-react';

export default function TeacherDashboard() {
  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline tracking-tight">Teacher Dashboard</h1>
        <p className="text-muted-foreground">Welcome, [Teacher Name]. Access your classes and student information.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><GraduationCap className="text-primary"/> My Students</CardTitle>
            <CardDescription>View your student list and their progress.</CardDescription>
          </CardHeader>
        </Card>
         <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BookOpen className="text-primary"/> Lesson Plans</CardTitle>
            <CardDescription>Access and manage your lesson materials.</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
             <CardTitle className="flex items-center gap-2"><PenSquare className="text-primary"/> Assignments</CardTitle>
             <CardDescription>Create and grade student assignments.</CardDescription>
          </CardHeader>
        </Card>
      </div>

       <Card>
        <CardHeader>
          <CardTitle>Upcoming Deadlines</CardTitle>
          <CardDescription>
            A list of upcoming assignment due dates and school events.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex items-center justify-center h-48 bg-muted rounded-md">
              <p className="text-muted-foreground">Your schedule and deadlines will appear here.</p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
