import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { interactionSystem } from '../systems/interactionSystem';

interface RobotDummyProps {
  id?: string;
  position?: [number, number, number];
  color?: string;
  animation?: 'idle' | 'walk' | 'pickup' | 'carry' | 'walk_in';
  scale?: number;
  visible?: boolean;
}

export default function RobotDummy({
  id = 'robot_dummy',
  position = [3, 0, -3],
  color = '#8899aa',
  animation = 'idle',
  scale = 1,
  visible = true,
}: RobotDummyProps) {
  const groupRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);

  const bodyColor = useMemo(() => new THREE.Color(color), [color]);
  const headColor = useMemo(() => new THREE.Color('#d0d0d0'), []);
  const jointColor = useMemo(() => new THREE.Color('#555555'), []);

  useFrame((_, delta) => {
    if (!visible) return;
    const t = Date.now() * 0.001;
    const speed = animation === 'walk' ? 5 : animation === 'idle' ? 0.5 : 3;

    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = Math.sin(t * speed) * 0.3;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = Math.sin(t * speed + Math.PI) * 0.3;
    }
    if (leftLegRef.current && animation === 'walk') {
      leftLegRef.current.rotation.x = Math.sin(t * 4) * 0.5;
    }
    if (rightLegRef.current && animation === 'walk') {
      rightLegRef.current.rotation.x = Math.sin(t * 4 + Math.PI) * 0.5;
    }

    // pickup animation
    if (animation === 'pickup') {
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = -0.8 + Math.sin(t * 2) * 0.1;
        rightArmRef.current.rotation.z = 0.2;
      }
    }

    // walk movement
    if (animation === 'walk' && groupRef.current) {
      groupRef.current.position.z += Math.sin(t) * 0.005;
    }
  });

  if (!visible) return null;

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Body */}
      <mesh position={[0, 1.2, 0]} castShadow>
        <boxGeometry args={[0.5, 0.7, 0.3]} />
        <meshStandardMaterial color={bodyColor} metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.7, 0]} castShadow>
        <boxGeometry args={[0.3, 0.28, 0.25]} />
        <meshStandardMaterial color={headColor} metalness={0.5} roughness={0.3} />
      </mesh>
      {/* Face plate */}
      <mesh position={[0, 1.7, 0.13]} castShadow>
        <planeGeometry args={[0.15, 0.12]} />
        <meshBasicMaterial color="#334455" />
      </mesh>
      {/* Eye sensors */}
      <mesh position={[-0.04, 1.73, 0.14]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshBasicMaterial color="#44aaff" />
      </mesh>
      <mesh position={[0.04, 1.73, 0.14]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshBasicMaterial color="#44aaff" />
      </mesh>
      {/* Joints */}
      {[[-0.35, 1.5, 0], [0.35, 1.5, 0], [-0.2, 0.85, 0], [0.2, 0.85, 0]].map((pos, i) => (
        <mesh key={i} position={[pos[0], pos[1], pos[2]]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color={jointColor} metalness={0.8} roughness={0.2} />
        </mesh>
      ))}
      {/* Left arm */}
      <group ref={leftArmRef} position={[-0.35, 1.3, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow>
          <boxGeometry args={[0.08, 0.4, 0.08]} />
          <meshStandardMaterial color={bodyColor} metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <boxGeometry args={[0.07, 0.15, 0.07]} />
          <meshStandardMaterial color={color} metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
      {/* Right arm */}
      <group ref={rightArmRef} position={[0.35, 1.3, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow>
          <boxGeometry args={[0.08, 0.4, 0.08]} />
          <meshStandardMaterial color={bodyColor} metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <boxGeometry args={[0.07, 0.15, 0.07]} />
          <meshStandardMaterial color={color} metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
      {/* Left leg */}
      <group ref={leftLegRef} position={[-0.15, 0.85, 0]}>
        <mesh position={[0, -0.35, 0]} castShadow>
          <boxGeometry args={[0.1, 0.7, 0.1]} />
          <meshStandardMaterial color={bodyColor} metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
      {/* Right leg */}
      <group ref={rightLegRef} position={[0.15, 0.85, 0]}>
        <mesh position={[0, -0.35, 0]} castShadow>
          <boxGeometry args={[0.1, 0.7, 0.1]} />
          <meshStandardMaterial color={bodyColor} metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}
