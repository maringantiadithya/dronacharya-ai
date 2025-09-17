
'use client';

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
import { LogIn } from 'lucide-react';
import { Logo } from '@/components/logo';

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = () => {
    // In a real app, you would handle authentication here.
    router.push('/dashboard');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
         <div className="flex flex-col items-center justify-center mb-6 text-center">
            <Logo className="size-16" />
            <h1 className="text-2xl font-bold font-headline mt-4">Dronacharya AI</h1>
            <p className="text-muted-foreground">Your AI-Powered Teaching Assistant</p>
        </div>
        
        <Card>
            <CardHeader>
            <CardTitle>Welcome Back</CardTitle>
            <CardDescription>
                Enter your credentials to access your dashboard.
            </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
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
                <LogIn className="mr-2 h-4 w-4" />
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
