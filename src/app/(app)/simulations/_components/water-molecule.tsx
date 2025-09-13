
'use client';

import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';

// Atom component
function Atom({ position, color, label }: { position: [number, number, number], color: string, label: string }) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[0.5, 32, 32]} />
      <meshStandardMaterial color={color} roughness={0.5} />
      <Text
        position={[0, 0, 0.6]}
        fontSize={0.4}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </mesh>
  );
}

// Bond component
function Bond({ start, end }: { start: THREE.Vector3, end: THREE.Vector3 }) {
  const direction = new THREE.Vector3().subVectors(end, start);
  const orientation = new THREE.Matrix4();
  orientation.lookAt(start, end, new THREE.Object3D().up);
  orientation.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));

  return (
    <mesh
      position={start.clone().add(direction.multiplyScalar(0.5))}
      matrix={orientation}
      matrixAutoUpdate={false}
    >
      <cylinderGeometry args={[0.1, 0.1, direction.length(), 16]} />
      <meshStandardMaterial color="grey" />
    </mesh>
  );
}

// Water Molecule (H2O)
export function WaterMolecule() {
  const oxygenPos = new THREE.Vector3(0, 0, 0);
  
  // H-O-H bond angle is ~104.5 degrees
  const angle = 104.5 * (Math.PI / 180);
  const bondLength = 1.5;
  
  const hydrogen1Pos = new THREE.Vector3(
    bondLength * Math.sin(angle / 2),
    bondLength * Math.cos(angle / 2),
    0
  );
  const hydrogen2Pos = new THREE.Vector3(
    -bondLength * Math.sin(angle / 2),
    bondLength * Math.cos(angle / 2),
    0
  );
  
  return (
    <Canvas camera={{ position: [0, 0, 8], fov: 50 }}>
      <ambientLight intensity={1.5} />
      <pointLight position={[10, 10, 10]} intensity={2} />
      
      {/* Atoms */}
      <Atom position={oxygenPos.toArray()} color="red" label="O" />
      <Atom position={hydrogen1Pos.toArray()} color="white" label="H" />
      <Atom position={hydrogen2Pos.toArray()} color="white" label="H" />
      
      {/* Bonds */}
      <Bond start={oxygenPos} end={hydrogen1Pos} />
      <Bond start={oxygenPos} end={hydrogen2Pos} />

      <OrbitControls />
    </Canvas>
  );
}
