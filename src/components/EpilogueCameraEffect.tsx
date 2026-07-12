import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../stores/gameStore';

interface EpilogueCameraEffectProps {
  active: boolean;
}

export default function EpilogueCameraEffect({ active }: EpilogueCameraEffectProps) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(4.5, 2.0, 3.5)); // Corner of room
  const targetLook = useRef(new THREE.Vector3(0, 1.2, -1)); // Look at table with cup
  const isActive = useRef(false);
  const progress = useRef(0);

  useEffect(() => {
    if (active) {
      isActive.current = true;
      progress.current = 0;
    }
  }, [active]);

  useFrame((_, delta) => {
    if (!isActive.current) return;
    progress.current = Math.min(1, progress.current + delta * 0.15); // ~6 seconds

    const t = easeInOutCubic(progress.current);
    camera.position.lerpVectors(
      new THREE.Vector3(0, 3, 6), // Starting position (rough default)
      targetPos.current,
      t,
    );

    // Smoothly look at the target
    const lookTarget = targetLook.current.clone();
    camera.lookAt(
      camera.position.x + (lookTarget.x - camera.position.x),
      lookTarget.y,
      camera.position.z + (lookTarget.z - camera.position.z),
    );
  });

  return null;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function useEpilogueCamera() {
  return EpilogueCameraEffect;
}
