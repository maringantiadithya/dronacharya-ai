
'use client';

import {
  BookText,
  ClipboardPen,
  Code,
  FileCheck,
  LayoutGrid,
  Lightbulb,
  Users,
  CheckSquare,
  UserPlus,
  GraduationCap,
  Presentation,
  Library,
  PlusSquare,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import Link from 'next/link';

const features = [
   {
    href: '/dashboard',
    label: 'Teacher Dashboard',
    icon: LayoutGrid,
    description: 'Manage assignments, students, and grades.',
  },
  {
    href: '/student/dashboard',
    label: 'Student Portal',
    icon: GraduationCap,
    description: 'Submit assignments and view grades.',
  },
   {
    href: '/lessons',
    label: 'Interactive Lessons',
    icon: Library,
    description: 'Engage students with structured, visual lessons.',
  },
  {
    href: '/lesson-creator',
    label: 'Lesson Creator',
    icon: PlusSquare,
    description: 'Create new lessons with AI-generated content and images.',
  },
  {
    href: '/whiteboard',
    label: 'Whiteboard',
    icon: ClipboardPen,
    description: 'Interactive whiteboard for lessons.',
  },
  {
    href: '/debugger',
    label: 'Code Compiler',
    icon: Code,
    description: 'Debug code with AI assistance.',
  },
  {
    href: '/quiz',
    label: 'Quiz Generator',
    icon: Lightbulb,
    description: 'Create quizzes from lesson notes.',
  },
  {
    href: '/story-generator',
    label: 'Story Generator',
    icon: BookText,
    description: 'Turn lessons into engaging stories.',
  },
  {
    href: '/ppt-generator',
    label: 'PPT Generator',
    icon: Presentation,
    description: 'Create presentations from lessons.',
  },
  {
    href: '/engagement-monitor',
    label: 'Engagement Monitor',
    icon: Users,
    description: 'Track student engagement in real-time.',
  },
  {
    href: '/quiz-results',
    label: 'Quiz Results',
    icon: CheckSquare,
    description: 'View and analyze quiz outcomes.',
  },
  {
    href: '/assignment-grader',
    label: 'Assignment Grader',
    icon: FileCheck,
    description: 'Grade student assignments with AI.',
  },
  {
    href: '/students',
    label: 'Register Student',
    icon: UserPlus,
    description: 'Manage student accounts.',
  },
];

export default function DashboardPage() {
  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">Teacher Dashboard</h1>
        <p className="text-muted-foreground">Welcome to Dronacharya AI. Here are your tools.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {features.map((feature) => (
          <Link href={feature.href} key={feature.href}>
            <Card className="h-full transform-gpu transition-all duration-200 ease-in-out hover:-translate-y-1 hover:shadow-lg">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{feature.label}</CardTitle>
                <feature.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
