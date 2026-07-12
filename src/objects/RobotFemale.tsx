import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface RobotFemaleProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  animation?: 'idle' | 'walk' | 'pickup' | 'carry';
  visible?: boolean;
  isPlayer?: boolean;
}

export default function RobotFemale({
  position = [0, 0, 0],
  animation = 'idle',
  visible = true,
}: RobotFemaleProps) {
  const groupRef = useRef<THREE.Group>(null);
  const leftShoulderRef = useRef<THREE.Group>(null);
  const rightShoulderRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const spineRef = useRef<THREE.Group>(null);

  // EVA-inspired materials
  const armorMaterial = useMemo(() =>
    new THREE.MeshStandardMaterial({ color: '#2a1a3a', metalness: 0.6, roughness: 0.25 }),
  []);
  const darkMaterial = useMemo(() =>
    new THREE.MeshStandardMaterial({ color: '#1a0a25', metalness: 0.7, roughness: 0.2 }),
  []);
  const accentMaterial = useMemo(() =>
    new THREE.MeshStandardMaterial({ color: '#44dd44', emissive: '#33bb33', emissiveIntensity: 0.8, metalness: 0.2, roughness: 0.15 }),
  []);
  const orangeMaterial = useMemo(() =>
    new THREE.MeshStandardMaterial({ color: '#ee7733', emissive: '#cc5511', emissiveIntensity: 0.5, metalness: 0.3, roughness: 0.2 }),
  []);
  const visorMaterial = useMemo(() =>
    new THREE.MeshStandardMaterial({ color: '#001111', emissive: '#00ff88', emissiveIntensity: 1.2, metalness: 0.9, roughness: 0.05 }),
  []);
  const jointMaterial = useMemo(() =>
    new THREE.MeshStandardMaterial({ color: '#111111', metalness: 0.95, roughness: 0.05 }),
  []);
  const paleMaterial = useMemo(() =>
    new THREE.MeshStandardMaterial({ color: '#c8c0d8', metalness: 0.4, roughness: 0.3 }),
  []);

  useFrame((_, _delta) => {
    if (!visible || !groupRef.current) return;
    const t = Date.now() * 0.001;

    // Idle — subtle breathing + micro-movements
    if (animation === 'idle') {
      if (groupRef.current) {
        groupRef.current.position.y = Math.sin(t * 1.3) * 0.008;
      }
      if (spineRef.current) {
        spineRef.current.rotation.x = Math.sin(t * 0.7) * 0.02;
      }
      if (leftShoulderRef.current) {
        leftShoulderRef.current.rotation.x = Math.sin(t * 0.8) * 0.06;
      }
      if (rightShoulderRef.current) {
        rightShoulderRef.current.rotation.x = Math.sin(t * 0.8 + 1) * 0.06;
      }
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = -0.2 + Math.sin(t * 0.8) * 0.04;
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = -0.2 + Math.sin(t * 0.8 + 1) * 0.04;
      }
      if (headRef.current) {
        headRef.current.rotation.y = Math.sin(t * 0.45) * 0.04;
        headRef.current.rotation.x = Math.sin(t * 0.55) * 0.02;
      }
    }

    // Walk animation
    if (animation === 'walk') {
      const ws = 5.5;
      const amp = 0.55;
      if (leftLegRef.current) {
        leftLegRef.current.rotation.x = Math.sin(t * ws) * amp;
      }
      if (rightLegRef.current) {
        rightLegRef.current.rotation.x = Math.sin(t * ws + Math.PI) * amp;
      }
      if (leftShoulderRef.current) {
        leftShoulderRef.current.rotation.x = Math.sin(t * ws + Math.PI) * 0.35;
      }
      if (rightShoulderRef.current) {
        rightShoulderRef.current.rotation.x = Math.sin(t * ws) * 0.35;
      }
      if (groupRef.current) {
        groupRef.current.position.y = Math.abs(Math.sin(t * ws * 2)) * 0.025;
      }
      if (spineRef.current) {
        spineRef.current.rotation.x = Math.sin(t * ws) * 0.06;
      }
    }

    // Pickup — right arm extends forward
    if (animation === 'pickup') {
      if (rightShoulderRef.current) {
        rightShoulderRef.current.rotation.x = -1.3 + Math.sin(t * 2) * 0.04;
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = -0.5;
      }
      if (spineRef.current) {
        spineRef.current.rotation.x = 0.2;
      }
    }
  });

  if (!visible) return null;

  return (
    <group ref={groupRef} position={position}>
      {/* === LEGS === */}
      {/* Left leg */}
      <group ref={leftLegRef} position={[-0.12, 0.85, 0]}>
        {/* Thigh armor */}
        <mesh position={[0, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.08, 0.35, 6, 10]} />
          <primitive object={darkMaterial} attach="material" />
        </mesh>
        {/* Thigh accent stripe */}
        <mesh position={[0.06, -0.22, 0.07]}>
          <boxGeometry args={[0.015, 0.28, 0.005]} />
          <primitive object={accentMaterial} attach="material" />
        </mesh>
        {/* Knee joint */}
        <mesh position={[0, -0.42, 0]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <primitive object={jointMaterial} attach="material" />
        </mesh>
        {/* Calf */}
        <mesh position={[0, -0.6, 0]} castShadow>
          <capsuleGeometry args={[0.06, 0.28, 6, 10]} />
          <primitive object={armorMaterial} attach="material" />
        </mesh>
        {/* Ankle */}
        <mesh position={[0, -0.78, 0]}>
          <sphereGeometry args={[0.04, 6, 6]} />
          <primitive object={jointMaterial} attach="material" />
        </mesh>
        {/* Foot — angular */}
        <mesh position={[0, -0.84, 0.03]} castShadow>
          <boxGeometry args={[0.08, 0.05, 0.14]} />
          <primitive object={darkMaterial} attach="material" />
        </mesh>
      </group>

      {/* Right leg */}
      <group ref={rightLegRef} position={[0.12, 0.85, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.08, 0.35, 6, 10]} />
          <primitive object={darkMaterial} attach="material" />
        </mesh>
        <mesh position={[-0.06, -0.22, 0.07]}>
          <boxGeometry args={[0.015, 0.28, 0.005]} />
          <primitive object={accentMaterial} attach="material" />
        </mesh>
        <mesh position={[0, -0.42, 0]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <primitive object={jointMaterial} attach="material" />
        </mesh>
        <mesh position={[0, -0.6, 0]} castShadow>
          <capsuleGeometry args={[0.06, 0.28, 6, 10]} />
          <primitive object={armorMaterial} attach="material" />
        </mesh>
        <mesh position={[0, -0.78, 0]}>
          <sphereGeometry args={[0.04, 6, 6]} />
          <primitive object={jointMaterial} attach="material" />
        </mesh>
        <mesh position={[0, -0.84, 0.03]} castShadow>
          <boxGeometry args={[0.08, 0.05, 0.14]} />
          <primitive object={darkMaterial} attach="material" />
        </mesh>
      </group>

      {/* === HIP / PELVIS === */}
      <mesh position={[0, 0.88, 0]} castShadow>
        <boxGeometry args={[0.28, 0.12, 0.16]} />
        <primitive object={darkMaterial} attach="material" />
      </mesh>
      {/* Hip accent line */}
      <mesh position={[0, 0.88, 0.09]}>
        <boxGeometry args={[0.24, 0.015, 0.003]} />
        <primitive object={accentMaterial} attach="material" />
      </mesh>

      {/* === SPINE / TORSO === */}
      <group ref={spineRef} position={[0, 0.98, 0]}>
        {/* Core torso — athletic V-shape */}
        {/* Lower torso */}
        <mesh position={[0, 0.12, 0]} castShadow>
          <capsuleGeometry args={[0.13, 0.2, 8, 12]} />
          <primitive object={armorMaterial} attach="material" />
        </mesh>
        {/* Upper torso — wider at shoulders */}
        <mesh position={[0, 0.38, 0]} castShadow>
          <capsuleGeometry args={[0.15, 0.22, 8, 12]} />
          <primitive object={armorMaterial} attach="material" />
        </mesh>
        {/* Chest plate — angular */}
        <mesh position={[0, 0.38, 0.13]} castShadow>
          <boxGeometry args={[0.2, 0.18, 0.04]} />
          <primitive object={darkMaterial} attach="material" />
        </mesh>
        {/* Sternum accent line */}
        <mesh position={[0, 0.38, 0.16]}>
          <boxGeometry args={[0.015, 0.3, 0.003]} />
          <primitive object={accentMaterial} attach="material" />
        </mesh>
        {/* Core sphere in chest */}
        <mesh position={[0, 0.44, 0.14]}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <primitive object={orangeMaterial} attach="material" />
        </mesh>
      </group>

      {/* === SHOULDER PYLONS (EVA iconic) === */}
      {/* Left pylon */}
      <group ref={leftShoulderRef} position={[-0.2, 1.45, 0]}>
        {/* Pylon base */}
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[0.1, 0.08, 0.1]} />
          <primitive object={darkMaterial} attach="material" />
        </mesh>
        {/* Pylon fin — tall angular plate */}
        <mesh position={[-0.02, 0.22, 0]} castShadow>
          <boxGeometry args={[0.04, 0.35, 0.12]} />
          <primitive object={armorMaterial} attach="material" />
        </mesh>
        {/* Pylon tip */}
        <mesh position={[-0.02, 0.42, 0]}>
          <boxGeometry args={[0.03, 0.06, 0.08]} />
          <primitive object={accentMaterial} attach="material" />
        </mesh>
        {/* Pylon edge glow */}
        <mesh position={[-0.04, 0.22, 0.07]}>
          <boxGeometry args={[0.005, 0.3, 0.005]} />
          <primitive object={accentMaterial} attach="material" />
        </mesh>
      </group>

      {/* Right pylon */}
      <group ref={rightShoulderRef} position={[0.2, 1.45, 0]}>
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[0.1, 0.08, 0.1]} />
          <primitive object={darkMaterial} attach="material" />
        </mesh>
        <mesh position={[0.02, 0.22, 0]} castShadow>
          <boxGeometry args={[0.04, 0.35, 0.12]} />
          <primitive object={armorMaterial} attach="material" />
        </mesh>
        <mesh position={[0.02, 0.42, 0]}>
          <boxGeometry args={[0.03, 0.06, 0.08]} />
          <primitive object={accentMaterial} attach="material" />
        </mesh>
        <mesh position={[0.04, 0.22, 0.07]}>
          <boxGeometry args={[0.005, 0.3, 0.005]} />
          <primitive object={accentMaterial} attach="material" />
        </mesh>
      </group>

      {/* === ARMS === */}
      {/* Left arm */}
      <group position={[-0.2, 1.4, 0]}>
        <group ref={leftArmRef}>
          {/* Upper arm */}
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.05, 0.28, 6, 10]} />
            <primitive object={armorMaterial} attach="material" />
          </mesh>
          {/* Arm accent ring */}
          <mesh position={[0, -0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.06, 0.008, 6, 12]} />
            <primitive object={accentMaterial} attach="material" />
          </mesh>
          {/* Elbow */}
          <mesh position={[0, -0.35, 0]}>
            <sphereGeometry args={[0.04, 6, 6]} />
            <primitive object={jointMaterial} attach="material" />
          </mesh>
          {/* Forearm */}
          <mesh position={[0, -0.5, 0]} castShadow>
            <capsuleGeometry args={[0.04, 0.22, 6, 10]} />
            <primitive object={darkMaterial} attach="material" />
          </mesh>
          {/* Wrist */}
          <mesh position={[0, -0.64, 0]}>
            <sphereGeometry args={[0.03, 6, 6]} />
            <primitive object={jointMaterial} attach="material" />
          </mesh>
          {/* Hand */}
          <mesh position={[0, -0.7, 0]} castShadow>
            <boxGeometry args={[0.05, 0.08, 0.04]} />
            <primitive object={paleMaterial} attach="material" />
          </mesh>
        </group>
      </group>

      {/* Right arm */}
      <group position={[0.2, 1.4, 0]}>
        <group ref={rightArmRef}>
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.05, 0.28, 6, 10]} />
            <primitive object={armorMaterial} attach="material" />
          </mesh>
          <mesh position={[0, -0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.06, 0.008, 6, 12]} />
            <primitive object={accentMaterial} attach="material" />
          </mesh>
          <mesh position={[0, -0.35, 0]}>
            <sphereGeometry args={[0.04, 6, 6]} />
            <primitive object={jointMaterial} attach="material" />
          </mesh>
          <mesh position={[0, -0.5, 0]} castShadow>
            <capsuleGeometry args={[0.04, 0.22, 6, 10]} />
            <primitive object={darkMaterial} attach="material" />
          </mesh>
          <mesh position={[0, -0.64, 0]}>
            <sphereGeometry args={[0.03, 6, 6]} />
            <primitive object={jointMaterial} attach="material" />
          </mesh>
          <mesh position={[0, -0.7, 0]} castShadow>
            <boxGeometry args={[0.05, 0.08, 0.04]} />
            <primitive object={paleMaterial} attach="material" />
          </mesh>
        </group>
      </group>

      {/* === HEAD === */}
      <group ref={headRef} position={[0, 1.6, 0]}>
        {/* Neck — slim */}
        <mesh position={[0, -0.06, 0]}>
          <cylinderGeometry args={[0.04, 0.05, 0.1, 10]} />
          <primitive object={darkMaterial} attach="material" />
        </mesh>
        {/* Neck ring */}
        <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.06, 0.01, 6, 12]} />
          <primitive object={accentMaterial} attach="material" />
        </mesh>
        {/* Head — sleek angular shape */}
        <mesh position={[0, 0.06, 0]} castShadow>
          <capsuleGeometry args={[0.08, 0.08, 6, 10]} />
          <primitive object={armorMaterial} attach="material" />
        </mesh>
        {/* Jaw — pointed */}
        <mesh position={[0, -0.01, 0.06]} castShadow>
          <coneGeometry args={[0.06, 0.08, 6]} />
          <primitive object={darkMaterial} attach="material" />
        </mesh>
        {/* Visor — EVA style sweeping */}
        <mesh position={[0, 0.07, 0.07]}>
          <boxGeometry args={[0.12, 0.03, 0.01]} />
          <primitive object={visorMaterial} attach="material" />
        </mesh>
        {/* Visor glow aura */}
        <mesh position={[0, 0.07, 0.08]}>
          <planeGeometry args={[0.14, 0.04]} />
          <meshBasicMaterial color="#00ff88" transparent opacity={0.4} />
        </mesh>
        {/* Side head sensors */}
        <mesh position={[-0.07, 0.06, 0.02]}>
          <boxGeometry args={[0.02, 0.04, 0.02]} />
          <primitive object={orangeMaterial} attach="material" />
        </mesh>
        <mesh position={[0.07, 0.06, 0.02]}>
          <boxGeometry args={[0.02, 0.04, 0.02]} />
          <primitive object={orangeMaterial} attach="material" />
        </mesh>
        {/* Crown crest */}
        <mesh position={[0, 0.13, 0]}>
          <boxGeometry args={[0.04, 0.04, 0.06]} />
          <primitive object={darkMaterial} attach="material" />
        </mesh>
      </group>

      {/* === BODY ACCENT LINES === */}
      {/* Spine glow */}
      <mesh position={[0, 1.1, -0.14]}>
        <boxGeometry args={[0.012, 0.6, 0.005]} />
        <meshBasicMaterial color="#44dd44" transparent opacity={0.5} />
      </mesh>
      {/* Waist accent ring */}
      <mesh position={[0, 0.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.15, 0.008, 6, 16]} />
        <meshBasicMaterial color="#44dd44" transparent opacity={0.5} />
      </mesh>
      {/* Collar bone accent */}
      <mesh position={[0, 1.42, 0.13]}>
        <boxGeometry args={[0.16, 0.01, 0.003]} />
        <meshBasicMaterial color="#44dd44" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}
