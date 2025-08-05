import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { FileCheck } from 'lucide-react';

export default function AssignmentGraderPage() {
  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col items-center justify-center h-[50vh] text-center">
        <FileCheck className="h-12 w-12 mb-4 text-primary animate-pulse" />
        <h1 className="text-2xl font-bold tracking-tight mb-2">Assignment Grader</h1>
        <p className="text-muted-foreground">
          This feature is coming soon.
        </p>
      </div>
    </div>
  );
}
