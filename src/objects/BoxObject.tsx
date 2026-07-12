import { useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { interactionSystem } from '../systems/interactionSystem';

interface BoxObjectProps {
  id?: string;
  position?: [number, number, number];
  color?: string;
  size?: [number, number, number];
}

export default function BoxObject({
  id = 'warehouse_box',
  position = [2, 0.4, -2],
  color = '#c49040',
  size = [0.5, 0.5, 0.5],
}: BoxObjectProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [isHighlighted, setIsHighlighted] = useState(false);
  const originalPos = useRef(new THREE.Vector3(...position));
  const registered = useRef(false);

  useEffect(() => {
    if (!groupRef.current || registered.current) return;
    registered.current = true;

    interactionSystem.register({
      id,
      mesh: groupRef.current,
      type: 'box',
      isPickable: true,
      isGrabbed: false,
      originalPosition: originalPos.current.clone(),
    });

    const unsub = interactionSystem.subscribe(() => {
      setIsHighlighted(interactionSystem.highlightedObject === id);
    });

    return () => {
      interactionSystem.unregister(id);
      registered.current = false;
      unsub();
    };
  }, [id]);

  useFrame(() => {
    if (!groupRef.current) return;
    if (isHighlighted && !interactionSystem.isObjectGrabbed(id)) {
      groupRef.current.rotation.y += 0.015;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh castShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={isHighlighted ? '#e8c870' : color}
          emissive={isHighlighted ? '#333333' : '#000000'}
          emissiveIntensity={isHighlighted ? 0.3 : 0}
          metalness={0.05}
          roughness={0.7}
        />
      </mesh>
      <mesh position={[size[0] / 2 + 0.005, 0, 0]}>
        <planeGeometry args={[0.02, size[1]]} />
        <meshBasicMaterial color="#d4b870" side={THREE.DoubleSide} />
      </mesh>
      {isHighlighted && (
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(...size)]} />
          <lineBasicMaterial color="#4488ff" transparent opacity={0.6} />
        </lineSegments>
      )}
    </group>
  );
}
