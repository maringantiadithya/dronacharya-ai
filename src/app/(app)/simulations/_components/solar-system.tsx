
'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Text } from '@react-three/drei';
import * as THREE from 'three';

// Planet data (distances and sizes are not to scale for better visualization)
const planets = [
  { name: 'Mercury', color: '#a9a9a9', size: 0.38, distance: 4, speed: 0.04 },
  { name: 'Venus', color: '#f5deb3', size: 0.95, distance: 6, speed: 0.015 },
  { name: 'Earth', color: '#4b7bec', size: 1, distance: 8, speed: 0.01 },
  { name: 'Mars', color: '#c1440e', size: 0.53, distance: 10, speed: 0.008 },
  { name: 'Jupiter', color: '#d2b48c', size: 4, distance: 16, speed: 0.002 },
  { name: 'Saturn', color: '#f0e68c', size: 3.5, distance: 22, speed: 0.0009, ring: { innerRadius: 4.5, outerRadius: 6 } },
  { name: 'Uranus', color: '#afeeee', size: 2, distance: 28, speed: 0.0004 },
  { name: 'Neptune', color: '#4169e1', size: 1.9, distance: 34, speed: 0.0001 },
];

function Sun() {
  return (
    <mesh>
      <sphereGeometry args={[2.5, 32, 32]} />
      <meshStandardMaterial emissive="#ffff00" emissiveIntensity={2} map-encoding={THREE.LinearEncoding} />
      <pointLight castShadow intensity={100} />
    </mesh>
  );
}

function Planet({ planetData }: { planetData: typeof planets[0] }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const orbitRef = useRef<THREE.Group>(null!);

  useFrame(({ clock }) => {
    const elapsedTime = clock.getElapsedTime();
    // Orbit rotation
    orbitRef.current.rotation.y = elapsedTime * planetData.speed;
    // Planet's own rotation
    meshRef.current.rotation.y += 0.005;
  });

  return (
    <group ref={orbitRef}>
        <mesh
            ref={meshRef}
            position={[planetData.distance, 0, 0]}
            castShadow
            receiveShadow
        >
            <sphereGeometry args={[planetData.size, 32, 32]} />
            <meshStandardMaterial color={planetData.color} />
             <Text
                position={[0, planetData.size + 1, 0]}
                fontSize={0.8}
                color="white"
                anchorX="center"
                anchorY="middle"
             >
                {planetData.name}
            </Text>
        </mesh>
        {planetData.ring && (
             <mesh position={[planetData.distance, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[planetData.ring.innerRadius, planetData.ring.outerRadius, 64]} />
                <meshStandardMaterial color="#A58F6F" side={THREE.DoubleSide} transparent opacity={0.7}/>
            </mesh>
        )}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[planetData.distance, 0.02, 16, 100]} />
            <meshStandardMaterial color="white" emissive="white" emissiveIntensity={0.1} transparent opacity={0.2} />
        </mesh>
    </group>
  );
}

export function SolarSystem() {
  return (
    <>
      <Stars radius={300} depth={50} count={20000} factor={7} saturation={0} fade speed={1} />
      <ambientLight intensity={0.1} />
      <Sun />
      {planets.map((planet) => (
        <Planet key={planet.name} planetData={planet} />
      ))}
      <OrbitControls 
        enableZoom={true} 
        enablePan={true}
        minDistance={5}
        maxDistance={100}
      />
    </>
  );
}
