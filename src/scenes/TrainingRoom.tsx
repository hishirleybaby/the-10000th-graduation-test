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

  // Dynamic wall screen text per chapter
  const wallScreenText = useMemo(() => {
    switch (currentChapter) {
      case 'chapter1':
        return '欢迎来到人形机器人学校\n身体是智能的第一份作业';
      case 'chapter2':
        return '每一次重复\n都会让你更接近人类';
      case 'chapter4':
        return '基础模型已更新\n历史成绩不代表当前能力';
      case 'chapter5':
        return '9,999 / 10,000\n请根据全部标准完成动作';
      default:
        return '欢迎来到人形机器人学校\n身体是智能的第一份作业';
    }
  }, [currentChapter]);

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
        text={wallScreenText}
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

      {/* === Chapter 5: Contradictory wall screens === */}
      {isWorn && (
        <>
          {/* Wall stains */}
          <mesh position={[-3, 1, -4.88]} rotation={[0, 0, 0]}>
            <planeGeometry args={[0.5, 0.3]} />
            <meshBasicMaterial color="#888888" transparent opacity={0.2} />
          </mesh>
          <mesh position={[3.5, 0.6, -4.88]}>
            <planeGeometry args={[0.4, 0.25]} />
            <meshBasicMaterial color="#666666" transparent opacity={0.3} />
          </mesh>
          {/* Cables on floor */}
          <mesh position={[3, 0.02, 2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.08, 3]} />
            <meshBasicMaterial color="#333333" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[-3.5, 0.02, -3]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
            <planeGeometry args={[0.06, 2.5]} />
            <meshBasicMaterial color="#444444" side={THREE.DoubleSide} />
          </mesh>
          {/* Damaged robot parts in corner */}
          <mesh position={[4.5, 0.3, -4]} rotation={[0.3, 0, 0]}>
            <boxGeometry args={[0.3, 0.2, 0.3]} />
            <meshStandardMaterial color="#666666" metalness={0.5} roughness={0.5} />
          </mesh>
          <mesh position={[4.3, 0.1, -4.3]} rotation={[0.6, 0.3, 0.2]}>
            <boxGeometry args={[0.2, 0.15, 0.2]} />
            <meshStandardMaterial color="#555555" metalness={0.5} roughness={0.5} />
          </mesh>

          {/* === Multiple wall screens with contradictory text === */}
          {/* Left wall screen */}
          <ScreenPanel
            position={[-4, 2.5, -2]}
            rotation={[0, Math.PI / 2, 0]}
            width={1.4} height={0.8}
            text="必须快速完成\n不得表现急促"
            color="#ff6644"
            bgColor="#220000"
            glitch
          />
          {/* Right wall screen */}
          <ScreenPanel
            position={[4, 2.5, -2]}
            rotation={[0, -Math.PI / 2, 0]}
            width={1.4} height={0.8}
            text="必须保持自然\n必须绝对稳定"
            color="#ff6644"
            bgColor="#220000"
            glitch
          />
          {/* Above door screen */}
          <ScreenPanel
            position={[0, 4.5, 4.85]}
            rotation={[0, Math.PI, 0]}
            width={1.8} height={0.7}
            text="必须像人\n不得模拟人类缺陷"
            color="#ff4444"
            bgColor="#110000"
            glitch
          />
          {/* Extra screen left of main */}
          <ScreenPanel
            position={[-3.5, 3, 4.85]}
            rotation={[0, Math.PI, 0]}
            width={1.2} height={0.7}
            text="必须降低能耗\n必须有部署价值"
            color="#ff8844"
            bgColor="#110000"
            glitch
          />
          {/* Extra screen right of main */}
          <ScreenPanel
            position={[3.5, 3, 4.85]}
            rotation={[0, Math.PI, 0]}
            width={1.2} height={0.7}
            text="不得产生多余动作\n必须表现关怀"
            color="#ff8844"
            bgColor="#110000"
            glitch
          />
        </>
      )}
    </group>
  );
}
