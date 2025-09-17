
'use client';

import {
  BookText,
  ClipboardPen,
  Code,
  Users,
  LayoutGrid,
  Lightbulb,
  CheckSquare,
  FileCheck,
  UserPlus,
  LogOut,
  GraduationCap,
  Presentation,
  Library,
  PlusSquare,
  Info,
  Building,
  Shield,
  Bot,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useTranslation } from '@/hooks/use-translation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const LANGUAGE_STORAGE_KEY = 'user-preferred-language';

type Feature = {
  icon: React.ElementType;
  titleKey: string;
  descriptionKey: string;
  href: string;
  comingSoon?: boolean;
};

const features: Feature[] = [
  { icon: Library, titleKey: 'interactiveLessons.title', descriptionKey: 'interactiveLessons.description', href: '/lessons' },
  { icon: PlusSquare, titleKey: 'lessonCreator.title', descriptionKey: 'lessonCreator.description', href: '/lesson-creator' },
  { icon: ClipboardPen, titleKey: 'whiteboard.title', descriptionKey: 'whiteboard.description', href: '/whiteboard' },
  { icon: Code, titleKey: 'codeCompiler.title', descriptionKey: 'codeCompiler.description', href: '/debugger' },
  { icon: Lightbulb, titleKey: 'quizGenerator.title', descriptionKey: 'quizGenerator.description', href: '/quiz' },
  { icon: BookText, titleKey: 'storyGenerator.title', descriptionKey: 'storyGenerator.description', href: '/story-generator' },
  { icon: Presentation, titleKey: 'pptGenerator.title', descriptionKey: 'pptGenerator.description', href: '/ppt-generator' },
  { icon: Users, titleKey: 'engagementMonitor.title', descriptionKey: 'engagementMonitor.description', href: '/engagement-monitor' },
  { icon: CheckSquare, titleKey: 'quizResults.title', descriptionKey: 'quizResults.description', href: '/quiz-results' },
  { icon: FileCheck, titleKey: 'assignmentGrader.title', descriptionKey: 'assignmentGrader.description', href: '/assignment-grader' },
  { icon: GraduationCap, titleKey: 'students.title', descriptionKey: 'students.description', href: '/students' },
  { icon: Info, titleKey: 'about.title', descriptionKey: 'about.description', href: '/about' },
];

export default function DashboardPage() {
  const { t, language } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState(language);

  useEffect(() => {
    setCurrentLanguage(language);
  }, [language]);
  
  const handleLanguageChange = (lang: string) => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    // Dispatch a custom event to notify other components of the language change
    window.dispatchEvent(new Event('languageChange'));
    setCurrentLanguage(lang);
  };
  
  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">{t('dashboard.title')}</h1>
          <p className="text-muted-foreground">{t('dashboard.welcome')}</p>
        </div>
        <div className="w-[180px]">
          <Select value={currentLanguage} onValueChange={handleLanguageChange}>
            <SelectTrigger>
              <SelectValue placeholder="Language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="English">English</SelectItem>
              <SelectItem value="Hindi">Hindi</SelectItem>
              <SelectItem value="Punjabi">Punjabi</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {features.map((feature) => (
          <Card key={feature.href} className="flex flex-col transform-gpu transition-all duration-200 ease-in-out hover:-translate-y-1 hover:shadow-xl">
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg font-headline">{t(feature.titleKey as any)}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="flex-grow">
              <CardDescription>{t(feature.descriptionKey as any)}</CardDescription>
            </CardContent>
            <CardContent>
              <Button asChild className="w-full">
                <Link href={feature.href}>{feature.comingSoon ? 'Coming Soon' : 'Launch'}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
       <div className="text-center text-muted-foreground text-sm pt-8">
            <p>Powered by <Bot className="inline-block size-4" /> Genkit and Google AI</p>
       </div>
    </div>
  );
}
