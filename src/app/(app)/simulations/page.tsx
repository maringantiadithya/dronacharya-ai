
'use client';

import { Suspense, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

// Dynamically import the client-side component with SSR turned off
const SimulationsClient = dynamic(() => import('./_components/simulations-client').then(mod => mod.SimulationsClient), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-4 text-muted-foreground">Loading Simulation...</p>
    </div>
  )
});

export default function SimulationsPage() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      <div className="p-4 sm:p-6 lg:p-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">3D Interactive Simulations</h1>
        <p className="text-muted-foreground">Explore complex topics with hands-on 3D models. Drag to orbit, and scroll to zoom.</p>
      </div>
      <div className="flex-grow p-4 pt-0">
        <Card className="h-full">
            <CardContent className="h-full p-0">
                 <Suspense fallback={
                    <div className="flex items-center justify-center h-full">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="ml-4 text-muted-foreground">Loading Simulation...</p>
                    </div>
                 }>
                    {isMounted && <SimulationsClient />}
                 </Suspense>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
