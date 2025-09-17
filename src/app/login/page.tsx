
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
import { LogIn, Bot } from 'lucide-react';
import { Logo } from '@/components/logo';
import { BackgroundSlideshow } from '@/components/background-slideshow';

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = () => {
    // In a real app, you would handle authentication here.
    router.push('/dashboard');
  };

  return (
    <>
      <BackgroundSlideshow />
      <div className="relative flex min-h-screen items-center justify-center bg-black/50 p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center max-w-6xl w-full">
          <div className="hidden md:flex flex-col gap-4 text-center md:text-left text-white">
            <div className="flex items-center gap-4 justify-center md:justify-start">
              <Logo className="size-16" />
              <h1 className="text-4xl lg:text-5xl font-bold font-headline drop-shadow-lg">Dronacharya AI</h1>
            </div>
            <p className="text-lg lg:text-xl text-slate-200 mt-2 drop-shadow-md">
              Your AI-Powered Teaching Assistant. Streamline your workflow, engage students, and enhance education with intelligent tools.
            </p>
            <p className="text-sm text-slate-300 mt-8 flex items-center justify-center md:justify-start gap-2 drop-shadow-md">
              <Bot className="size-4" /> Powered by Genkit and Google AI
            </p>
          </div>

          <div className="w-full max-w-md mx-auto">
            <Card className="shadow-2xl bg-card/80 backdrop-blur-lg border-white/10">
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
      </div>
    </>
  );
}
