import { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { interactionSystem } from '../systems/interactionSystem';

interface TargetZoneProps {
  id?: string;
  position?: [number, number, number];
  size?: [number, number];
  color?: string;
  label?: string;
}

export default function TargetZone({
  id = 'target_zone',
  position = [0, 0.01, 0],
  size = [0.6, 0.6],
  color = '#4488ff',
  label = '',
}: TargetZoneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [isHighlighted, setIsHighlighted] = useState(false);

  useEffect(() => {
    if (!groupRef.current) return;
    interactionSystem.register({
      id,
      mesh: groupRef.current,
      type: 'zone',
      isPickable: false,
      isGrabbed: false,
      originalPosition: new THREE.Vector3(...position),
    });

    const unsub = interactionSystem.subscribe(() => {
      setIsHighlighted(interactionSystem.highlightedObject === id);
    });

    return () => {
      interactionSystem.unregister(id);
      unsub();
    };
  }, [id]);

  return (
    <group ref={groupRef} position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <planeGeometry args={size} />
        <meshBasicMaterial
          color={isHighlighted ? '#66aaff' : color}
          side={THREE.DoubleSide}
          transparent
          opacity={isHighlighted ? 0.6 : 0.25}
        />
      </mesh>
      {/* Border lines */}
      <lineSegments rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <edgesGeometry args={[new THREE.PlaneGeometry(...size)]} />
        <lineBasicMaterial color={isHighlighted ? '#ffffff' : color} transparent opacity={0.8} />
      </lineSegments>
      {/* Corner markers */}
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([cx, cz], i) => (
        <mesh key={i} position={[cx * size[0] / 2, 0.01, cz * size[1] / 2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.08, 0.08]} />
          <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} transparent opacity={0.9} />
        </mesh>
      ))}
    </group>
  );
}
