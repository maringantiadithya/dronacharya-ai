'use client';

import { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { UploadCloud, File as FileIcon, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { gradeAssignment } from '@/ai/flows/grade-assignment';

const teachers = [
  { id: 'tea_1', name: 'Mr. Smith' },
  { id: 'tea_2', name: 'Ms. Jones' },
  { id: 'tea_3', name: 'Dr. Brown' },
];

const formSchema = z.object({
  studentName: z.string().min(2, 'Name is required.'),
  studentId: z.string().min(1, 'Student ID is required.'),
  teacherId: z.string().min(1, 'Please select a teacher.'),
  assignmentContext: z.string().min(10, 'Please provide some context for the assignment.'),
  file: z.instanceof(File).refine(file => file.size > 0, 'Please upload a file.'),
});

type FormValues = z.infer<typeof formSchema>;

export default function StudentDashboardPage() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        studentName: '',
        studentId: '',
        teacherId: '',
        assignmentContext: '',
        file: new File([], ""),
    }
  });

  const fileRef = form.register('file');

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    // In a real app, you would post this data to your server.
    // The server would then call the AI flow.
    // For this demo, we'll simulate it and show a success message.
    console.log('Form data:', data);
    
    // Simulate API call and AI grading
    await new Promise(resolve => setTimeout(resolve, 2000));

    toast({
        title: 'Assignment Submitted!',
        description: 'Your assignment has been sent to your teacher for review.',
    });
    form.reset();
    setIsLoading(false);
  };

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
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Submit Assignment</CardTitle>
              <CardDescription>
                Fill out the details below and upload your assignment file.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="studentName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Jane Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="studentId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Student ID</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 12345" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="teacherId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teacher</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select your teacher" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {teachers.map(teacher => (
                                <SelectItem key={teacher.id} value={teacher.id}>
                                    {teacher.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                     </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="assignmentContext"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assignment Context</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., 'History essay on the American Revolution', 'Math homework for Chapter 5', etc."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="file"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assignment File</FormLabel>
                    <FormControl>
                      <div
                        className="relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                            form.setValue('file', e.dataTransfer.files[0], { shouldValidate: true });
                          }
                        }}
                      >
                        <input
                          type="file"
                          className="absolute w-full h-full opacity-0"
                          {...fileRef}
                          onChange={(e) => {
                             if(e.target.files && e.target.files[0]) {
                                field.onChange(e.target.files[0]);
                             }
                          }}
                        />
                         {form.watch('file')?.name ? (
                            <div className="text-center text-primary">
                                <FileIcon className="mx-auto h-12 w-12" />
                                <p className="mt-2 font-semibold">{form.watch('file').name}</p>
                                <p className="text-xs text-muted-foreground">{Math.round(form.watch('file').size / 1024)} KB</p>
                            </div>
                         ) : (
                            <div className="text-center text-muted-foreground">
                                <UploadCloud className="mx-auto h-12 w-12" />
                                <p className="mt-2 font-semibold">Drag & Drop or Click to Upload</p>
                                <p className="text-xs">PDF, TXT, JPG, PNG</p>
                            </div>
                         )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? 'Submitting...' : 'Submit Assignment'}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </Form>
    </div>
  );
}
