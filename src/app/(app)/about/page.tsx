
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, Code, BookOpen, Bot, Target, BrainCircuit, Users, ClipboardPen, FileCheck, Presentation, Mic, Library, PlusSquare, Globe, Scale, PersonStanding, LandPlot } from 'lucide-react';

export default function AboutPage() {

  const features = [
    {
      icon: BrainCircuit,
      title: 'AI-Powered Teaching Tools',
      description: 'Leverage a suite of intelligent tools designed to automate administrative tasks, create dynamic content, and provide personalized learning experiences.'
    },
    {
      icon: Target,
      title: 'Enhanced Student Engagement',
      description: 'From interactive lessons to real-time engagement monitoring, Dronacharya AI provides innovative ways to capture and maintain student focus.'
    },
    {
      icon: Library,
      title: 'Seamless Content Creation',
      description: 'Effortlessly generate complete lessons, engaging stories, and professional presentations from simple topics or lesson notes, complete with AI-generated illustrations.'
    }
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
  
  const detailedFeatures = [
      { icon: Mic, name: 'Everyday English', description: 'Daily AI-powered pronunciation and vocabulary practice to improve language skills.' },
      { icon: Library, name: 'Interactive Lessons', description: 'Explore a library of pre-built, visually-rich lessons on various subjects, available for both online and offline use.' },
      { icon: PlusSquare, name: 'Lesson Creator', description: 'Generate complete, multi-slide lessons from a single topic, including text and images tailored to specific age groups.' },
      { icon: ClipboardPen, name: 'AI Whiteboard', description: 'An intelligent whiteboard that converts handwriting to text, checks for mistakes, and offers step-by-step help on complex topics.' },
      { icon: Code, name: 'Code Debugger', description: 'An AI-powered tool that analyzes code snippets in various languages to identify bugs and recommend fixes.' },
      { icon: Lightbulb, name: 'Quiz Generator', description: 'Automatically create engaging quizzes from whiteboard content or lesson notes to assess understanding and re-engage students.' },
      { icon: BookOpen, name: 'Story Generator', description: 'Transform dry lesson notes into captivating, illustrated stories with optional audio narration to make learning more memorable.' },
      { icon: Presentation, name: 'Presentation (PPT) Generator', description: 'Instantly convert lesson context into a structured presentation with titles, bullet points, and relevant images for each slide.' },
      { icon: Users, name: 'Student Engagement Monitoring', description: 'Utilize the device camera and AI to provide real-time, privacy-preserving analysis of student engagement levels during a lesson.' },
      { icon: FileCheck, name: 'AI Assignment Grader', description: 'Automate the grading process by allowing AI to review student submissions, provide a grade, and offer detailed, constructive feedback.' },
  ];

  const sdgGoals = [
    {
        icon: LandPlot,
        sdg: "SDG 4: Quality Education",
        description: "By providing AI-driven tools for personalized content creation, automated grading, and real-time engagement monitoring, Dronacharya AI directly contributes to making high-quality education more accessible, effective, and tailored to individual student needs."
    },
    {
        icon: Scale,
        sdg: "SDG 10: Reduced Inequalities",
        description: "The platform's multi-language translation for lessons and text-to-speech capabilities help bridge language and accessibility barriers. Personalized help from the AI Whiteboard ensures that students who are struggling receive the support they need to keep pace, reducing educational disparities."
    },
    {
        icon: PersonStanding,
        sdg: "SDG 5: Gender Equality",
        description: "AI can be a powerful tool for creating unbiased educational materials. Dronacharya AI's content generators can be guided to produce stories and lessons that feature diverse role models and promote gender-inclusive narratives, fostering an environment of equality from a young age."
    },
    {
        icon: Globe,
        sdg: "SDG 16: Peace, Justice, and Strong Institutions",
        description: "The Story and Lesson Generators can be used to create content focused on global citizenship, cultural understanding, and social harmony. By teaching these values, the platform helps build a foundation for more peaceful and inclusive societies."
    }
  ];

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-bold font-headline tracking-tight">About Dronacharya AI</h1>
        <p className="text-xl text-muted-foreground mt-2">Your Comprehensive AI-Powered Teaching Assistant</p>
      </header>

      <Card className="bg-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary">
            <Target />
            Our Mission
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-lg text-muted-foreground">
          <p>
            In an era of digital transformation, Dronacharya AI is designed to be a modern-day guru for educators. Our mission is to empower teachers by automating administrative burdens and providing intelligent tools for creating dynamic, engaging, and personalized learning experiences. We aim to free up educators to do what they do best: inspire and mentor the next generation.
          </p>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {features.map((feature, index) => (
            <Card key={index}>
                <CardHeader className="items-center text-center">
                    <div className="p-3 bg-primary/10 rounded-full mb-2">
                        <feature.icon className="size-8 text-primary" />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-center text-muted-foreground">
                    <p>{feature.description}</p>
                </CardContent>
            </Card>
        ))}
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
              Dronacharya is a revered guru from the Hindu epic, the Mahābhārata. He was a master of advanced military arts and served as the royal teacher for the princes, mentoring both the Pandavas and the Kauravas.
            </p>
            <p>
              The name "Dronacharya" combines "Drona" (meaning vessel) and "Acharya" (meaning teacher). In this application, <strong>Dronacharya AI</strong> acts as a wise and dedicated digital teacher, designed to empower educators and guide students on their learning journey with intelligent tools and support.
            </p>
          </CardContent>
        </Card>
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
      </div>

       <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="text-primary" />
            Core Features in Detail
          </CardTitle>
          <CardDescription>
            A deep dive into the suite of tools that enhance the educational experience.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {detailedFeatures.map((feature) => (
                <div key={feature.name} className="flex items-start gap-4 p-4 rounded-lg bg-muted/50">
                    <feature.icon className="size-8 text-primary shrink-0 mt-1" />
                    <div>
                        <h3 className="font-semibold">{feature.name}</h3>
                        <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                </div>
            ))}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="text-primary" />
            Our Commitment to Sustainable Development Goals
          </CardTitle>
          <CardDescription>
            Using technology to build a better, more inclusive future for all learners.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            {sdgGoals.map((goal) => (
                 <div key={goal.sdg} className="flex items-start gap-4 p-4 rounded-lg border bg-card">
                    <div className="p-3 bg-primary/10 rounded-full">
                        <goal.icon className="size-8 text-primary shrink-0" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-primary">{goal.sdg}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>
                    </div>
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

    