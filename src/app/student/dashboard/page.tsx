import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { GraduationCap, UploadCloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function StudentDashboardPage() {
  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Student Portal
        </h1>
        <p className="text-muted-foreground">
          Welcome! Here you can submit your assignments and view your grades.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Submit Assignment</CardTitle>
          <CardDescription>
            Upload your completed assignment here. Make sure to select your teacher.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center h-[30vh] text-center border-2 border-dashed rounded-lg">
          <UploadCloud className="h-12 w-12 mb-4 text-muted-foreground" />
          <h2 className="text-xl font-bold tracking-tight mb-2">Drag & Drop or Click to Upload</h2>
          <p className="text-muted-foreground mb-4">
            Supported formats: PDF, TXT, JPG, PNG
          </p>
           <Button>
             Select File
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
