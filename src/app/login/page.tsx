
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, School } from 'lucide-react';
import { Logo } from '@/components/logo';

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState('student');
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherName, setTeacherName] = useState('');


  const handleLogin = () => {
    if (role === 'teacher') {
      const teachers = JSON.parse(localStorage.getItem('teachers') || '[]');
      const teacherExists = teachers.some((t: any) => t.email === teacherEmail);
      
      if (!teacherExists && teacherEmail && teacherName) {
        const newTeacher = {
          id: `tea_${Date.now()}`,
          name: teacherName,
          email: teacherEmail,
        };
        teachers.push(newTeacher);
        localStorage.setItem('teachers', JSON.stringify(teachers));
      }
      router.push('/dashboard');
    } else {
      router.push('/student/dashboard');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
         <div className="flex justify-center mb-6">
            <Logo className="size-16" />
        </div>
        <Tabs defaultValue="student" className="w-full" onValueChange={setRole}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="student">
              <User className="mr-2 h-4 w-4" />
              Student
            </TabsTrigger>
            <TabsTrigger value="teacher">
              <School className="mr-2 h-4 w-4" />
              Teacher
            </TabsTrigger>
          </TabsList>
          <TabsContent value="student">
            <Card>
              <CardHeader>
                <CardTitle>Student Login</CardTitle>
                <CardDescription>
                  Access your assignments and grades.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="student-email">Email</Label>
                  <Input id="student-email" type="email" placeholder="student@example.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="student-password">Password</Label>
                  <Input id="student-password" type="password" />
                </div>
              </CardContent>
              <CardFooter className="flex-col gap-4">
                <Button className="w-full" onClick={handleLogin}>Sign In</Button>
                 <Button variant="link" size="sm" className="text-muted-foreground">
                    Don't have an account? Sign Up
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
          <TabsContent value="teacher">
            <Card>
              <CardHeader>
                <CardTitle>Teacher Login</CardTitle>
                <CardDescription>
                  Manage your classes and grade assignments.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="space-y-2">
                  <Label htmlFor="teacher-name">Full Name</Label>
                  <Input id="teacher-name" type="text" placeholder="e.g. John Doe" value={teacherName} onChange={(e) => setTeacherName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="teacher-email">Email</Label>
                  <Input id="teacher-email" type="email" placeholder="teacher@example.com" value={teacherEmail} onChange={(e) => setTeacherEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="teacher-password">Password</Label>
                  <Input id="teacher-password" type="password" />
                </div>
              </CardContent>
               <CardFooter className="flex-col gap-4">
                <Button className="w-full" onClick={handleLogin}>Sign In</Button>
                 <Button variant="link" size="sm" className="text-muted-foreground">
                    Don't have an account? Sign Up
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
