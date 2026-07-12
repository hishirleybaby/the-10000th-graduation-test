import { useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { interactionSystem } from '../systems/interactionSystem';

interface CupProps {
  id?: string;
  position?: [number, number, number];
  color?: string;
  chapter?: string;
}

export default function Cup({
  id = 'training_cup',
  position = [0, 0.85, -1],
  color = '#e0e0e0',
}: CupProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [isHighlighted, setIsHighlighted] = useState(false);
  const [isGrabbed, setIsGrabbed] = useState(false);
  const originalPos = useRef(new THREE.Vector3(...position));
  const registered = useRef(false);

  useEffect(() => {
    if (!groupRef.current || registered.current) return;
    registered.current = true;

    interactionSystem.register({
      id,
      mesh: groupRef.current,
      type: 'cup',
      isPickable: true,
      isGrabbed: false,
      originalPosition: originalPos.current.clone(),
    });

    const unsub = interactionSystem.subscribe(() => {
      setIsHighlighted(interactionSystem.highlightedObject === id);
      setIsGrabbed(interactionSystem.isObjectGrabbed(id));
    });

    return () => {
      interactionSystem.unregister(id);
      registered.current = false;
      unsub();
    };
  }, [id]);

  useFrame(() => {
    if (!groupRef.current) return;
    if (isHighlighted && !isGrabbed) {
      groupRef.current.rotation.y += 0.02;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.07, 0.25, 16]} />
        <meshStandardMaterial
          color={isHighlighted ? '#ffffff' : color}
          emissive={isHighlighted ? '#444444' : '#000000'}
          emissiveIntensity={isHighlighted ? 0.5 : 0}
          metalness={0.1}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0.09, 0.15, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <torusGeometry args={[0.04, 0.01, 8, 12, Math.PI]} />
        <meshStandardMaterial
          color={isHighlighted ? '#ffffff' : color}
          emissive={isHighlighted ? '#444444' : '#000000'}
          emissiveIntensity={isHighlighted ? 0.5 : 0}
          metalness={0.1}
          roughness={0.4}
        />
      </mesh>
      {isHighlighted && !isGrabbed && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.09, 0.11, 32]} />
          <meshBasicMaterial color="#4488ff" side={THREE.DoubleSide} transparent opacity={0.6} />
        </mesh>
      )}
    </group>
  );
}
