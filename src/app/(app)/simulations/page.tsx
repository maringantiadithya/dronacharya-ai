
'use client';

import { Suspense, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, Stage, Html } from '@react-three/drei';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { collection, getDocs } from 'firebase/firestore';
import { db, storage } from '@/lib/firebase';
import { ref, getDownloadURL } from 'firebase/storage';
import Image from 'next/image';
import { Loader2, Play, Pause, RotateCcw } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

type Simulation = {
  id: string;
  title: string;
  description: string;
  category: 'Physics' | 'Chemistry';
  thumbnailUrl: string;
  modelUrl: string;
};

// Placeholder component for the 3D model, loaded via URL
function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} />;
}

// 3D Viewer component
function SimulationViewer({ modelUrl }: { modelUrl: string }) {
  return (
    <div className="w-full h-full bg-muted rounded-lg">
      <Canvas shadows camera={{ position: [0, 2, 10], fov: 50 }}>
        <Suspense
          fallback={
            <Html center>
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </Html>
          }
        >
          <Stage environment="city" intensity={0.6}>
            <Model url={modelUrl} />
          </Stage>
        </Suspense>
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}

// Main page component
export default function SimulationsPage() {
  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSimulation, setSelectedSimulation] = useState<Simulation | null>(null);

  useEffect(() => {
    const fetchSimulations = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'simulations'));
        const sims: Simulation[] = await Promise.all(
          querySnapshot.docs.map(async (doc) => {
            const data = doc.data();
            const thumbnailUrl = await getDownloadURL(ref(storage, data.thumbnailPath));
            const modelUrl = await getDownloadURL(ref(storage, data.modelPath));
            return {
              id: doc.id,
              title: data.title,
              description: data.description,
              category: data.category,
              thumbnailUrl,
              modelUrl,
            };
          })
        );
        setSimulations(sims);
      } catch (error) {
        console.error("Error fetching simulations:", error);
        // In a real app, show a toast notification
      } finally {
        setIsLoading(false);
      }
    };

    fetchSimulations();
  }, []);

  const categories = [...new Set(simulations.map((sim) => sim.category))];

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          3D Interactive Simulations
        </h1>
        <p className="text-muted-foreground">
          Explore complex topics in Physics and Chemistry through hands-on 3D models.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-12">
            {[...Array(2)].map((_, i) => (
                <section key={i}>
                    <Skeleton className="h-8 w-48 mb-4" />
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {[...Array(3)].map((_, j) => (
                           <Card key={j}>
                               <CardHeader>
                                   <Skeleton className="h-40 w-full mb-4" />
                                   <Skeleton className="h-6 w-3/4" />
                                   <Skeleton className="h-4 w-1/2" />
                               </CardHeader>
                               <CardContent><Skeleton className="h-10 w-full" /></CardContent>
                           </Card>
                        ))}
                    </div>
                </section>
            ))}
        </div>
      ) : (
        <div className="space-y-12">
          {categories.map((category) => (
            <section key={category}>
              <h2 className="text-2xl font-bold font-headline mb-4 pb-2 border-b">
                {category}
              </h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {simulations
                  .filter((sim) => sim.category === category)
                  .map((sim) => (
                    <Card key={sim.id} className="flex flex-col h-full">
                      <CardHeader>
                        <div className="relative aspect-video w-full mb-4">
                          <Image
                            src={sim.thumbnailUrl}
                            alt={sim.title}
                            fill
                            className="rounded-lg object-cover"
                          />
                        </div>
                        <CardTitle>{sim.title}</CardTitle>
                        <CardDescription>{sim.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="flex-grow">
                        <Badge variant="secondary">{sim.category}</Badge>
                      </CardContent>
                      <CardFooter>
                        <Button
                          className="w-full"
                          onClick={() => setSelectedSimulation(sim)}
                        >
                          Launch Simulation
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <Dialog
        open={!!selectedSimulation}
        onOpenChange={(isOpen) => !isOpen && setSelectedSimulation(null)}
      >
        <DialogContent className="max-w-4xl h-[80vh] flex flex-col p-0">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle className="text-2xl">{selectedSimulation?.title}</DialogTitle>
            <DialogDescription>{selectedSimulation?.description}</DialogDescription>
          </DialogHeader>
          <div className="flex-grow p-6 pt-2 h-full">
            {selectedSimulation && (
              <SimulationViewer modelUrl={selectedSimulation.modelUrl} />
            )}
          </div>
          <div className="bg-muted/50 p-4 border-t flex items-center justify-center gap-4">
              <p className="text-sm text-muted-foreground hidden sm:block">Controls:</p>
              <Button variant="outline" size="sm"><Play className="mr-2" /> Play</Button>
              <Button variant="outline" size="sm"><Pause className="mr-2" /> Pause</Button>
              <Button variant="outline" size="sm"><RotateCcw className="mr-2" /> Reset</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
