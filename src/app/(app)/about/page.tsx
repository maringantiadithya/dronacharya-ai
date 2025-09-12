
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, Code, BookOpen, Bot } from 'lucide-react';

export default function AboutPage() {
  const features = [
    'Interactive Lessons & Creator',
    'AI-Powered Whiteboard',
    'Code Compiler & Debugger',
    'Automated Quiz & Story Generation',
    'Presentation (PPT) Generator',
    'Student Engagement Monitoring',
    'AI Assignment Grader',
    'Student Management Portal',
  ];

  const techStack = [
    'Next.js',
    'React',
    'TypeScript',
    'Tailwind CSS',
    'ShadCN UI',
    'Genkit',
    'Google Gemini & Imagen',
  ];

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline tracking-tight">About Dronacharya AI</h1>
        <p className="text-muted-foreground">Your comprehensive AI-powered teaching assistant.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="text-primary" />
              The Story Behind the Name
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              Dronacharya is a revered guru from the Hindu epic, the Mahābhārata. He was a master of advanced military arts and served as the royal teacher for the princes of the Kuru kingdom, mentoring both the Pandavas and the Kauravas.
            </p>
            <p>
              The name "Dronacharya" combines "Drona" (meaning vessel) and "Acharya" (meaning teacher). He is regarded as a paragon of martial instruction and brilliant strategy. In the context of this application, <strong>Dronacharya AI</strong> acts as a wise and dedicated digital teacher, designed to empower educators and guide students on their learning journey with intelligent tools and support.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="text-primary" />
              Core Features
            </CardTitle>
            <CardDescription>
              A suite of tools to enhance the educational experience.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {features.map((feature) => (
              <Badge key={feature} variant="secondary" className="text-sm py-1">
                {feature}
              </Badge>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="text-primary" />
            Technology Stack
          </CardTitle>
          <CardDescription>
            Built with modern, robust, and scalable technologies.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {techStack.map((tech) => (
            <div key={tech} className="flex items-center justify-center p-2 px-4 bg-muted rounded-md text-sm font-medium">
              {tech}
            </div>
          ))}
        </CardContent>
      </Card>
      
       <div className="text-center text-muted-foreground text-sm pt-4">
            <p>Powered by <Bot className="inline-block size-4" /> Genkit and Google AI</p>
       </div>
    </div>
  );
}
