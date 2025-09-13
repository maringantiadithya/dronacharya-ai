
'use client';

import { useRef, useState, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Text } from '@react-three/drei';
import * as THREE from 'three';
import { Button } from '@/components/ui/button';

// Component for a single atom
function Atom({ position, color, label }: { position: [number, number, number], color: string, label: string }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  return (
    <group position={position}>
      <Sphere ref={meshRef} args={[0.5, 32, 32]}>
        <meshStandardMaterial color={color} />
      </Sphere>
      <Text
        position={[0, 0.7, 0]}
        fontSize={0.25}
        color="black"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  );
}

// The main scene for the water molecule
function WaterScene({ isAnimating, onAnimationEnd }: { isAnimating: boolean, onAnimationEnd: () => void }) {
  const groupRef = useRef<THREE.Group>(null!);
  const h1Ref = useRef<THREE.Group>(null!);
  const h2Ref = useRef<THREE.Group>(null!);

  const initialH1Pos = new THREE.Vector3(-3, 1, 0);
  const initialH2Pos = new THREE.Vector3(3, 1, 0);

  // Target positions for the bonded molecule (bent shape)
  const angle = 104.5 * (Math.PI / 180); // water molecule bond angle
  const distance = 1.2;
  const targetH1Pos = new THREE.Vector3(distance * Math.cos(angle / 2), distance * Math.sin(angle / 2), 0);
  const targetH2Pos = new THREE.Vector3(distance * Math.cos(angle / 2), -distance * Math.sin(angle / 2), 0);
  
  useFrame((state, delta) => {
    if (isAnimating) {
        // Animate hydrogen atoms towards their target positions
        h1Ref.current.position.lerp(targetH1Pos, delta * 2);
        h2Ref.current.position.lerp(targetH2Pos, delta * 2);

        // Check if animation is close to finished
        if (h1Ref.current.position.distanceTo(targetH1Pos) < 0.01) {
            h1Ref.current.position.copy(targetH1Pos);
            h2Ref.current.position.copy(targetH2Pos);
            onAnimationEnd();
        }
    } else {
        // Animate back to initial positions when reset
        h1Ref.current.position.lerp(initialH1Pos, delta * 2);
        h2Ref.current.position.lerp(initialH2Pos, delta * 2);
    }
  });

  return (
    <>
      <ambientLight intensity={0.8} />
      <pointLight position={[10, 10, 10]} />
      <group ref={groupRef}>
        {/* Oxygen Atom (center) */}
        <Atom position={[0, 0, 0]} color="red" label="O" />
        {/* Hydrogen Atoms */}
        <group ref={h1Ref} position={initialH1Pos}>
            <Atom position={[0,0,0]} color="white" label="H" />
        </group>
         <group ref={h2Ref} position={initialH2Pos}>
            <Atom position={[0,0,0]} color="white" label="H" />
        </group>
      </group>
      <OrbitControls />
    </>
  );
}


// The main component that wraps the canvas and controls
export function WaterMoleculeSimulation() {
    const [isAnimating, setIsAnimating] = useState(false);
    
    const handlePlay = () => setIsAnimating(true);
    const handleReset = () => setIsAnimating(false);
    const handleAnimationEnd = () => setIsAnimating(false);

    return (
        <div className="w-full h-full flex flex-col">
            <div className="flex-grow bg-muted rounded-lg relative">
                 <Canvas camera={{ position: [0, 0, 10], fov: 50 }}>
                    <WaterScene isAnimating={isAnimating} onAnimationEnd={handleAnimationEnd} />
                 </Canvas>
            </div>
             <div className="bg-muted/50 p-4 border-t flex items-center justify-center gap-4">
              <p className="text-sm text-muted-foreground hidden sm:block">Controls:</p>
              <Button variant="outline" size="sm" onClick={handlePlay} disabled={isAnimating}> Play Animation</Button>
              <Button variant="outline" size="sm" onClick={handleReset}> Reset</Button>
          </div>
        </div>
    );
}
