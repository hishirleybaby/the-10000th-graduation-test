import { useMemo } from 'react';
import * as THREE from 'three';
import { Cup, CameraProp, ScreenPanel, TrainingTable, TargetZone } from '../objects';
import SloganPoster from '../objects/SloganPoster';
import { useGameStore } from '../stores/gameStore';
import { chapterConfigs } from '../data/chapters';
import { getWallTextures } from '../systems/textureSystem';

export default function TrainingRoom() {
  const currentChapter = useGameStore((s) => s.currentChapter);
  const chapter = chapterConfigs[currentChapter] ?? chapterConfigs.chapter1;

  const isWorn = currentChapter === 'chapter5';
  const isDark = currentChapter === 'chapter4' || currentChapter === 'chapter5';

  // Surreal wall textures
  const wallTextures = useMemo(() => getWallTextures(), []);

  // Floor texture with subtle reflective grid
  const floorTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#faf0e6';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(100, 100, 180, 0.3)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 512; i += 32) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  return (
    <group>
      {/* === Floor === */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial map={floorTexture} roughness={0.8} />
      </mesh>

      {/* === Walls === */}
      {/* Back wall */}
      <mesh position={[0, 3, -5]} receiveShadow>
        <boxGeometry args={[10, 6, 0.2]} />
        <meshStandardMaterial map={wallTextures.back} roughness={0.5} metalness={0.1} />
      </mesh>
      {/* Left wall */}
      <mesh position={[-5, 3, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[10, 6, 0.2]} />
        <meshStandardMaterial map={wallTextures.left} roughness={0.5} metalness={0.1} />
      </mesh>
      {/* Right wall */}
      <mesh position={[5, 3, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[10, 6, 0.2]} />
        <meshStandardMaterial map={wallTextures.right} roughness={0.5} metalness={0.1} />
      </mesh>
      {/* Ceiling */}
      <mesh position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial map={wallTextures.ceiling} roughness={0.5} />
      </mesh>
      {/* Front wall with door gap */}
      <mesh position={[-3, 3, 5]} receiveShadow>
        <boxGeometry args={[4, 6, 0.2]} />
        <meshStandardMaterial map={wallTextures.front} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[3, 3, 5]} receiveShadow>
        <boxGeometry args={[4, 6, 0.2]} />
        <meshStandardMaterial map={wallTextures.front} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[0, 5, 5]}>
        <boxGeometry args={[2, 2, 0.2]} />
        <meshStandardMaterial map={wallTextures.front} roughness={0.5} metalness={0.1} />
      </mesh>

      {/* === Ceiling lights === */}
      {[[-2, 5.8, -2], [2, 5.8, -2], [0, 5.8, 2]].map((pos, i) => (
        <group key={i} position={[pos[0], pos[1], pos[2]]}>
          <mesh>
            <boxGeometry args={[0.8, 0.08, 0.3]} />
            <meshStandardMaterial color="#fffef8" emissive="#fffef0" emissiveIntensity={isDark ? 0.5 : 1.2} />
          </mesh>
        </group>
      ))}

      {/* === Table A (source) === */}
      <TrainingTable position={[-2, 0, -1]} />

      {/* === Table B (target) === */}
      <TrainingTable position={[2, 0, -1]} />

      {/* === Cup on Table A === */}
      <Cup id="training_cup" position={[-2, 0.82, -1]} />

      {/* === Cup placement zone on Table B === */}
      <TargetZone id="cup_zone" position={[2, 0.79, -1]} size={[0.4, 0.4]} label="目标桌" />
      <TargetZone id="small_zone" position={[2, 0.79, -1]} size={[0.15, 0.15]} color="#ff8844" label="精确区域" />

      {/* === Floor line === */}
      <TargetZone id="start_line" position={[0, 0.01, 1.5]} size={[0.8, 0.3]} color="#ffcc00" label="定位线" />

      {/* === Cameras === */}
      <CameraProp position={[-3, 3.5, -3]} lookAt={[0, 0.8, -1]} active />
      <CameraProp position={[3, 3.5, -3]} lookAt={[0, 0.8, -1]} active />
      {currentChapter === 'chapter5' && (
        <>
          <CameraProp position={[-2, 2.5, -4]} lookAt={[0, 0.8, -1]} active />
          <CameraProp position={[2, 2.5, -4]} lookAt={[0, 0.8, -1]} active />
        </>
      )}

      {/* === Wall Screen === */}
      <ScreenPanel
        id="wall_screen"
        position={[0, 4.2, -4.85]}
        width={2.5}
        height={1.4}
        text="欢迎来到人形机器人学校\n身体是智能的第一份作业"
        color={isDark ? '#8888cc' : '#44aaff'}
        glitch={currentChapter === 'chapter5'}
      />

      {/* === School slogan on wall === */}
      <ScreenPanel
        position={[-4, 3.5, 4.85]}
        rotation={[0, Math.PI, 0]}
        width={1.8}
        height={0.8}
        text={currentChapter === 'chapter5' ? '... ... ...' : '每一次重复\n都更接近人类'}
        color={isWorn ? '#aa8866' : '#4488ff'}
        bgColor={isWorn ? '#221100' : '#001122'}
        glitch={currentChapter === 'chapter5'}
      />

      {/* === Slogan Posters === */}
      <SloganPoster position={[0, 1.8, -4.88]} variant="wall" />

      {/* === Wear marks in chapter 5 === */}
      {isWorn && (
        <>
          {/* Wall stains */}
          <mesh position={[-3, 1, -4.88]} rotation={[0, 0, 0]}>
            <planeGeometry args={[0.5, 0.3]} />
            <meshBasicMaterial color="#888888" transparent opacity={0.2} />
          </mesh>
          {/* Cables on floor */}
          <mesh position={[3, 0.02, 2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.08, 3]} />
            <meshBasicMaterial color="#333333" side={THREE.DoubleSide} />
          </mesh>
          {/* Damaged robot parts in corner */}
          <mesh position={[4.5, 0.3, -4]} rotation={[0.3, 0, 0]}>
            <boxGeometry args={[0.3, 0.2, 0.3]} />
            <meshStandardMaterial color="#666666" metalness={0.5} roughness={0.5} />
          </mesh>
        </>
      )}
    </group>
  );
}
