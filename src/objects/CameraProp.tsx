import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CameraPropProps {
  position?: [number, number, number];
  lookAt?: [number, number, number];
  active?: boolean;
  scale?: number;
}

export default function CameraProp({
  position = [0, 3, -3],
  lookAt = [0, 1, 0],
  active = true,
  scale = 1,
}: CameraPropProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    // Look at target
    const target = new THREE.Vector3(...lookAt);
    groupRef.current.lookAt(target);

    // Blink light
    if (lightRef.current && active) {
      const blink = Math.sin(Date.now() * 0.003) > 0.3;
      (lightRef.current.material as THREE.MeshBasicMaterial).color.set(
        blink ? '#ff3333' : '#330000'
      );
    }
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Camera body */}
      <mesh>
        <boxGeometry args={[0.15, 0.1, 0.2]} />
        <meshStandardMaterial color="#222222" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Lens */}
      <mesh position={[0, 0, -0.12]}>
        <cylinderGeometry args={[0.04, 0.05, 0.08, 16]} />
        <meshStandardMaterial color="#111111" metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Recording light */}
      <mesh ref={lightRef} position={[0, 0.04, 0.1]}>
        <sphereGeometry args={[0.015, 8, 8]} />
        <meshBasicMaterial color={active ? '#ff3333' : '#330000'} />
      </mesh>
      {/* Mount */}
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
        <meshStandardMaterial color="#444444" metalness={0.7} roughness={0.3} />
      </mesh>
      {active && (
        <mesh position={[0, -0.02, -0.15]}>
          <coneGeometry args={[0.03, 0.3, 8]} />
          <meshBasicMaterial color="#ff0000" transparent opacity={0.05} />
        </mesh>
      )}
    </group>
  );
}
