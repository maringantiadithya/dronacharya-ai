
'use client';

import { Suspense, useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SolarSystem } from './_components/solar-system';
import { PeriodicTable } from './_components/periodic-table';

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
        <Tabs defaultValue="solar-system" className="h-full flex flex-col">
          <TabsList className="w-full">
            <TabsTrigger value="solar-system" className="w-full">Solar System</TabsTrigger>
            <TabsTrigger value="periodic-table" className="w-full">Periodic Table</TabsTrigger>
          </TabsList>
          <TabsContent value="solar-system" className="flex-grow mt-4">
            <Card className="h-full">
                <CardContent className="h-full p-0">
                    <Suspense fallback={
                        <div className="flex items-center justify-center h-full">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            <p className="ml-4 text-muted-foreground">Loading Simulation...</p>
                        </div>
                    }>
                        {isMounted ? <SolarSystem /> : (
                          <div className="flex items-center justify-center h-full">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            <p className="ml-4 text-muted-foreground">Loading Simulation...</p>
                          </div>
                        )}
                    </Suspense>
                </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="periodic-table" className="flex-grow mt-4">
             <Card className="h-full">
                <CardContent className="h-full p-0">
                    <Suspense fallback={
                        <div className="flex items-center justify-center h-full">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            <p className="ml-4 text-muted-foreground">Loading Simulation...</p>
                        </div>
                    }>
                        {isMounted ? <PeriodicTable /> : (
                          <div className="flex items-center justify-center h-full">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            <p className="ml-4 text-muted-foreground">Loading Simulation...</p>
                          </div>
                        )}
                    </Suspense>
                </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
