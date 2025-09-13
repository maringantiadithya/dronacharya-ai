
'use client';

import * as THREE from 'three';
import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';

const elements = [
  { symbol: 'H', name: 'Hydrogen', number: 1, x: 1, y: 1 },
  { symbol: 'He', name: 'Helium', number: 2, x: 18, y: 1 },
  { symbol: 'Li', name: 'Lithium', number: 3, x: 1, y: 2 },
  { symbol: 'Be', name: 'Beryllium', number: 4, x: 2, y: 2 },
  { symbol: 'B', name: 'Boron', number: 5, x: 13, y: 2 },
  { symbol: 'C', name: 'Carbon', number: 6, x: 14, y: 2 },
  { symbol: 'N', name: 'Nitrogen', number: 7, x: 15, y: 2 },
  { symbol: 'O', name: 'Oxygen', number: 8, x: 16, y: 2 },
  { symbol: 'F', name: 'Fluorine', number: 9, x: 17, y: 2 },
  { symbol: 'Ne', name: 'Neon', number: 10, x: 18, y: 2 },
  { symbol: 'Na', name: 'Sodium', number: 11, x: 1, y: 3 },
  { symbol: 'Mg', name: 'Magnesium', number: 12, x: 2, y: 3 },
  { symbol: 'Al', name: 'Aluminum', number: 13, x: 13, y: 3 },
  { symbol: 'Si', name: 'Silicon', number: 14, x: 14, y: 3 },
  { symbol: 'P', name: 'Phosphorus', number: 15, x: 15, y: 3 },
  { symbol: 'S', name: 'Sulfur', number: 16, x: 16, y: 3 },
  { symbol: 'Cl', name: 'Chlorine', number: 17, x: 17, y: 3 },
  { symbol: 'Ar', name: 'Argon', number: 18, x: 18, y: 3 },
];

function Element({ element }: { element: typeof elements[0] }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const boxSize = 2;
  const spacing = 2.2;

  const handleClick = () => {
    // In a real app, you could show more details about the element here.
    console.log(`Clicked on ${element.name}`);
  };

  return (
    <mesh
      ref={meshRef}
      position={[(element.x - 9.5) * spacing, (5 - element.y) * spacing, 0]}
      onClick={handleClick}
    >
      <boxGeometry args={[boxSize, boxSize, boxSize]} />
      <meshStandardMaterial color={`hsl(${element.number * 13}, 90%, 60%)`} />
      <Text position={[0, 0, boxSize / 2 + 0.01]} fontSize={0.5} color="white">
        {element.symbol}
      </Text>
      <Text position={[0, -0.6, boxSize / 2 + 0.01]} fontSize={0.25} color="white">
        {element.name}
      </Text>
      <Text position={[-0.7, 0.7, boxSize / 2 + 0.01]} fontSize={0.2} color="white">
        {element.number}
      </Text>
    </mesh>
  );
}

export function PeriodicTable() {
  return (
    <Canvas camera={{ position: [0, 0, 40], fov: 50 }}>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} />
      {elements.map((el) => (
        <Element key={el.number} element={el} />
      ))}
      <OrbitControls />
    </Canvas>
  );
}
