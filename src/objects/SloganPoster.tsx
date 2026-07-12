import { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../stores/gameStore';
import { ChapterId } from '../types/game';

interface SloganPosterProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  variant?: 'wall' | 'floor' | 'floating' | 'giant';
}

// Intensity grows with chapter: 0.1 → 1.0+
const CHAPTER_INTENSITY: Record<ChapterId, number> = {
  chapter1: 0.15,
  chapter2: 0.3,
  chapter3: 0.5,
  chapter3b: 0.65,
  chapter4: 0.8,
  chapter5: 0.95,
  chapter6: 1.2,
  epilogue: 1.5,
};

export function getChapterIntensity(chapter: ChapterId): number {
  return CHAPTER_INTENSITY[chapter] ?? 0.1;
}

function createSloganTexture(intensity: number, width = 1024, height = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Background
  const bgAlpha = 0.7 + intensity * 0.3;
  if (intensity < 0.5) {
    ctx.fillStyle = `rgba(255, 255, 255, ${bgAlpha})`;
  } else if (intensity < 0.8) {
    ctx.fillStyle = `rgba(240, 235, 225, ${bgAlpha})`;
  } else {
    ctx.fillStyle = `rgba(220, 210, 200, ${bgAlpha})`;
  }
  ctx.fillRect(0, 0, width, height);

  // Border
  const borderAlpha = 0.3 + intensity * 0.5;
  ctx.strokeStyle = `rgba(0, 0, 0, ${borderAlpha})`;
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, width - 16, height - 16);

  // Main text — fit within canvas
  const fontSize = Math.floor(52 + intensity * 16);
  ctx.fillStyle = `rgba(0, 0, 0, ${0.7 + intensity * 0.3})`;
  ctx.font = `bold ${fontSize}px "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TECHNOLOGY WILL SAVE US', width / 2, height * 0.45);

  // Subtitle
  const subFontSize = Math.floor(16 + intensity * 6);
  ctx.fillStyle = `rgba(80, 80, 80, ${0.4 + intensity * 0.3})`;
  ctx.font = `${subFontSize}px "Courier New", monospace`;
  ctx.fillText('— EMBODIED AI FACTORY —', width / 2, height * 0.75);

  // Glitch/distress effects intensify with chapter
  if (intensity > 0.6) {
    for (let i = 0; i < Math.floor(intensity * 15); i++) {
      const gx = Math.random() * width;
      const gy = Math.random() * height;
      const gw = 20 + Math.random() * width * 0.4 * intensity;
      const gh = 2 + Math.random() * 6 * intensity;
      ctx.fillStyle = `rgba(${Math.random() > 0.5 ? 255 : 0}, ${Math.random() * 100}, ${Math.random() * 100}, ${0.05 * intensity})`;
      ctx.fillRect(gx, gy, gw, gh);
    }
  }

  // Grime/dirt overlay
  if (intensity > 0.8) {
    for (let i = 0; i < Math.floor(intensity * 20); i++) {
      const dx = Math.random() * width;
      const dy = Math.random() * height;
      ctx.beginPath();
      ctx.arc(dx, dy, 1 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(100, 80, 60, ${0.05 * intensity})`;
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function SloganPoster({
  position = [0, 2, -4.8],
  rotation = [0, 0, 0],
  variant = 'wall',
}: SloganPosterProps) {
  const chapter = useGameStore((s) => s.currentChapter);
  const flashCount = useGameStore((s) => s.sloganFlashCount);
  const intensity = CHAPTER_INTENSITY[chapter] ?? 0.1;
  const groupRef = useRef<THREE.Group>(null);
  const [isFlashing, setIsFlashing] = useState(false);

  const texture = useMemo(() => createSloganTexture(intensity), [intensity]);

  // Flash on task completion
  useEffect(() => {
    setIsFlashing(true);
    const t = setTimeout(() => setIsFlashing(false), 600);
    return () => clearTimeout(t);
  }, [flashCount]);

  // Scale grows with chapter + flash boost
  const baseScale = variant === 'giant' ? 3 : variant === 'floor' ? 2.5 : variant === 'floating' ? 1.5 : 1;
  const scale = baseScale * (0.8 + intensity * 0.5) * (isFlashing ? 1.3 : 1);

  // Floating animation for floating variant
  useFrame(() => {
    if (variant === 'floating' && groupRef.current) {
      groupRef.current.position.y += Math.sin(Date.now() * 0.002) * 0.003;
    }
  });

  const width = variant === 'giant' ? 6 : variant === 'floor' ? 5 : variant === 'floating' ? 2.5 : 2;
  const height = width * 0.25;

  return (
    <group ref={groupRef} position={position} rotation={rotation as unknown as [number, number, number]} scale={scale}>
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={texture}
          transparent
          opacity={0.6 + intensity * 0.4 + (isFlashing ? 0.3 : 0)}
          side={variant === 'floor' ? THREE.DoubleSide : THREE.FrontSide}
        />
      </mesh>
      {/* Glow frame for intensity > 0.7 */}
      {intensity > 0.7 && (
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[width + 0.3, height + 0.15]} />
          <meshBasicMaterial
            color={intensity > 1 ? '#ff4444' : '#ffaa44'}
            transparent
            opacity={0.1 * intensity * (isFlashing ? 2.5 : 1)}
          />
        </mesh>
      )}
    </group>
  );
}
