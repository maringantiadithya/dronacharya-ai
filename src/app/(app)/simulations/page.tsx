
'use client';

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

// Dynamically import the SimulationViewer component with SSR turned off
const WaterMoleculeSimulation = dynamic(
  () => import('./_components/water-molecule-simulation').then(mod => mod.WaterMoleculeSimulation), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-muted rounded-lg flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="ml-2">Loading Simulation...</p>
    </div>
  ),
});


// Main page component
export default function SimulationsPage() {
  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 h-[calc(100vh-5rem)] flex flex-col">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          3D Interactive Simulations
        </h1>
        <p className="text-muted-foreground">
          Explore the formation of a water molecule (H₂O) with this interactive 3D model.
        </p>
      </div>

      <div className="flex-grow h-full">
         <WaterMoleculeSimulation />
      </div>

    </div>
  );
}
