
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { User, Shield, School, UserCheck } from 'lucide-react';
import { Logo } from '@/components/logo';

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState('teacher');

  const handleLogin = () => {
    // In a real app, you would handle authentication here.
    // For this prototype, we'll just store the role and redirect.
    localStorage.setItem('userRole', role);
    router.push('/dashboard');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
         <div className="flex flex-col items-center justify-center mb-6 text-center">
            <Logo className="size-16" />
            <h1 className="text-2xl font-bold font-headline mt-4">School Quality Assessment Platform</h1>
            <p className="text-muted-foreground">Log in to continue</p>
        </div>
        
        <Card>
            <CardHeader>
            <CardTitle>Welcome Back</CardTitle>
            <CardDescription>
                Select your role and enter your credentials to access your dashboard.
            </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="role">Your Role</Label>
                <Select value={role} onValueChange={setRole}>
                    <SelectTrigger id="role">
                        <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="teacher">
                           <div className="flex items-center gap-2">
                             <User className="size-4" /> Teacher
                           </div>
                        </SelectItem>
                        <SelectItem value="school-admin">
                           <div className="flex items-center gap-2">
                             <School className="size-4" /> School Admin
                           </div>
                        </SelectItem>
                        <SelectItem value="regulator">
                           <div className="flex items-center gap-2">
                            <Shield className="size-4" /> Regulator
                           </div>
                        </SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" />
            </div>
            </CardContent>
            <CardFooter className="flex-col gap-4">
            <Button className="w-full" onClick={handleLogin}>
                <UserCheck className="mr-2 h-4 w-4" />
                Sign In
            </Button>
            <Button variant="link" size="sm" className="text-muted-foreground">
                Forgot password?
            </Button>
            </CardFooter>
        </Card>
      </div>
    </div>
  );
}
