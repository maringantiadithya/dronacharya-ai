
'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, Stage, Html } from '@react-three/drei';
import { Loader2 } from 'lucide-react';

// Placeholder component for the 3D model, loaded via URL
function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} />;
}

// 3D Viewer component
export function SimulationViewer({ modelUrl }: { modelUrl: string }) {
  return (
    <div className="w-full h-full bg-muted rounded-lg">
      <Canvas shadows camera={{ position: [0, 2, 10], fov: 50 }}>
        <Suspense
          fallback={
            <Html center>
              <div className="flex items-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-2">Loading model...</span>
              </div>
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
