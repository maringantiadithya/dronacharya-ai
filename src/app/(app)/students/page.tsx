
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { StudentTable } from './_components/student-table';
import { mockStudents } from './mock-data';

export default function StudentsPage() {
  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Student Management
        </h1>
        <p className="text-muted-foreground">
          View, add, and manage student accounts.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Student Roster</CardTitle>
          <CardDescription>
            A list of all students in the system. Click the actions menu to view a student's portal.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StudentTable initialStudents={mockStudents} />
        </CardContent>
      </Card>
    </div>
  );
}
