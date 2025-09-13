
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
  Info,
  Orbit,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import { useTranslation } from '@/hooks/use-translation';

const features = [
   {
    href: '/dashboard',
    labelKey: 'dashboard.title',
    icon: LayoutGrid,
    descriptionKey: 'dashboard.description',
  },
  {
    href: '/student/dashboard',
    labelKey: 'studentPortal.title',
    icon: GraduationCap,
    descriptionKey: 'studentPortal.description',
  },
   {
    href: '/lessons',
    labelKey: 'interactiveLessons.title',
    icon: Library,
    descriptionKey: 'interactiveLessons.description',
  },
  {
    href: '/lesson-creator',
    labelKey: 'lessonCreator.title',
    icon: PlusSquare,
    descriptionKey: 'lessonCreator.description',
  },
  {
    href: '/whiteboard',
    labelKey: 'whiteboard.title',
    icon: ClipboardPen,
    descriptionKey: 'whiteboard.description',
  },
  {
    href: '/debugger',
    labelKey: 'codeCompiler.title',
    icon: Code,
    descriptionKey: 'codeCompiler.description',
  },
  {
    href: '/quiz',
    labelKey: 'quizGenerator.title',
    icon: Lightbulb,
    descriptionKey: 'quizGenerator.description',
  },
  {
    href: '/story-generator',
    labelKey: 'storyGenerator.title',
    icon: BookText,
    descriptionKey: 'storyGenerator.description',
  },
  {
    href: '/ppt-generator',
    labelKey: 'pptGenerator.title',
    icon: Presentation,
    descriptionKey: 'pptGenerator.description',
  },
   {
    href: '/simulations',
    labelKey: 'simulations.title',
    icon: Orbit,
    descriptionKey: 'simulations.description',
  },
  {
    href: '/engagement-monitor',
    labelKey: 'engagementMonitor.title',
    icon: Users,
    descriptionKey: 'engagementMonitor.description',
  },
  {
    href: '/quiz-results',
    labelKey: 'quizResults.title',
    icon: CheckSquare,
    descriptionKey: 'quizResults.description',
  },
  {
    href: '/assignment-grader',
    labelKey: 'assignmentGrader.title',
    icon: FileCheck,
    descriptionKey: 'assignmentGrader.description',
  },
  {
    href: '/students',
    labelKey: 'registerStudent.title',
    icon: UserPlus,
    descriptionKey: 'registerStudent.description',
  },
  {
    href: '/about',
    labelKey: 'about.title',
    icon: Info,
    descriptionKey: 'about.description',
  },
];

export default function DashboardPage() {
  const { t } = useTranslation();

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">{t('dashboard.title')}</h1>
        <p className="text-muted-foreground">{t('dashboard.welcome')}</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {features.map((feature) => (
          <Link href={feature.href} key={feature.href}>
            <Card className="h-full transform-gpu transition-all duration-200 ease-in-out hover:-translate-y-1 hover:shadow-lg">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t(feature.labelKey)}</CardTitle>
                <feature.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">{t(feature.descriptionKey)}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
