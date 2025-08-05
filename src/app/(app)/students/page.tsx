import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { type Student } from '@/lib/types';
import { StudentTable } from './_components/student-table';

const mockStudents: Student[] = [
  {
    id: '1',
    name: 'Alice Johnson',
    email: 'alice.j@example.com',
    userId: 'usr_alicej',
    lastLogin: '2024-05-20T10:00:00Z',
    status: 'Active',
  },
  {
    id: '2',
    name: 'Bob Williams',
    email: 'bob.w@example.com',
    userId: 'usr_bobw',
    lastLogin: '2024-05-19T14:30:00Z',
    status: 'Active',
  },
  {
    id: '3',
    name: 'Charlie Brown',
    email: 'charlie.b@example.com',
    userId: 'usr_charlieb',
    lastLogin: '2024-04-15T09:00:00Z',
    status: 'Inactive',
  },
  {
    id: '4',
    name: 'Diana Prince',
    email: 'diana.p@example.com',
    userId: 'usr_dianap',
    lastLogin: '2024-05-21T11:45:00Z',
    status: 'Active',
  },
  {
    id: '5',
    name: 'Ethan Hunt',
    email: 'ethan.h@example.com',
    userId: 'usr_ethanh',
    lastLogin: '2024-05-18T18:00:00Z',
    status: 'Active',
  },
];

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
            A list of all students in the system.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StudentTable initialStudents={mockStudents} />
        </CardContent>
      </Card>
    </div>
  );
}
