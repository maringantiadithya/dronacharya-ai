
'use client';

import { Canvas } from '@react-three/fiber';
import { SolarSystem } from './solar-system';

export function SimulationsClient() {
  return (
    <Canvas camera={{ position: [0, 20, 50], fov: 45 }} shadows>
      <SolarSystem />
    </Canvas>
  );
}
