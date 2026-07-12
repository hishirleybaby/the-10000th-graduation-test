import { useRef, useEffect } from 'react';
import * as THREE from 'three';

interface ScreenPanelProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  text?: string;
  color?: string;
  bgColor?: string;
  glitch?: boolean;
  id?: string;
}
import { interactionSystem } from '../systems/interactionSystem';

export default function ScreenPanel({
  position = [0, 2, -4],
  rotation = [0, 0, 0],
  width = 2,
  height = 1.2,
  text = '',
  color = '#44aaff',
  bgColor = '#001122',
  glitch = false,
  id,
}: ScreenPanelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    // Create canvas texture
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = Math.round(512 * (height / width));
    canvasRef.current = canvas;
    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    textureRef.current = texture;

    // Register as interactable if id provided
    if (id && groupRef.current) {
      interactionSystem.register({
        id,
        mesh: groupRef.current,
        type: 'screen',
        isPickable: false,
        isGrabbed: false,
        originalPosition: new THREE.Vector3(...position),
      });
    }

    return () => {
      if (id) interactionSystem.unregister(id);
      texture.dispose();
    };
  }, [id, width, height]);

  // Update canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const texture = textureRef.current;
    if (!canvas || !texture) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Border
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

    // Text
    if (text) {
      ctx.fillStyle = color;
      const fontSize = Math.min(28, canvas.width / (text.length * 0.4));
      ctx.font = `${fontSize}px "Courier New", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const lines = text.split('\n');
      const lineHeight = fontSize * 1.4;
      const startY = canvas.height / 2 - ((lines.length - 1) * lineHeight) / 2;

      lines.forEach((line, i) => {
        ctx.fillText(line, canvas.width / 2, startY + i * lineHeight);
      });
    }

    // Glitch effect
    if (glitch && Math.random() > 0.7) {
      const glitchX = Math.random() * canvas.width * 0.1;
      const glitchY = Math.random() * canvas.height * 0.1;
      const glitchW = Math.random() * canvas.width * 0.5;
      const glitchH = Math.random() * 30;
      const imgData = ctx.getImageData(glitchX, glitchY, glitchW, glitchH);
      ctx.putImageData(imgData, glitchX + Math.random() * 20 - 10, glitchY);
    }

    texture.needsUpdate = true;
  }, [text, color, bgColor, glitch, width, height]);

  return (
    <group ref={groupRef} position={position} rotation={rotation as unknown as [number, number, number]}>
      {/* Screen frame */}
      <mesh>
        <boxGeometry args={[width + 0.1, height + 0.1, 0.05]} />
        <meshStandardMaterial color="#333333" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Screen */}
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={textureRef.current} />
      </mesh>
      {/* Screen glow */}
      <mesh position={[0, 0, 0.04]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial color={color} transparent opacity={0.05} />
      </mesh>
      {/* Stand */}
      <mesh position={[0, -height / 2 - 0.3, 0]}>
        <boxGeometry args={[0.08, 0.6, 0.08]} />
        <meshStandardMaterial color="#444444" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, -height / 2 - 0.6, 0]}>
        <boxGeometry args={[width * 0.6, 0.05, width * 0.3]} />
        <meshStandardMaterial color="#444444" metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
}
