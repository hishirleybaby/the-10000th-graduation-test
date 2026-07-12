import { useMemo } from 'react';
import * as THREE from 'three';
import { Cup, CameraProp, ScreenPanel, TrainingTable, TargetZone, RobotDummy } from '../objects';
import SloganPoster from '../objects/SloganPoster';
import { getWallTextures } from '../systems/textureSystem';
import { useGameStore } from '../stores/gameStore';

export default function FinalRoom() {
  const wallTextures = useMemo(() => getWallTextures(), []);
  const epilogueActive = useGameStore((s) => s.epilogueCameraActive);

  const floorTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#1a1a2a';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#bbbbbb';
    ctx.lineWidth = 1;
    for (let i = 0; i < 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }, []);

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={floorTexture} roughness={0.8} />
      </mesh>

      {/* Walls */}
      <mesh position={[0, 3, -4]} receiveShadow>
        <boxGeometry args={[8, 6, 0.2]} />
        <meshStandardMaterial map={wallTextures.back} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[-4, 3, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[8, 6, 0.2]} />
        <meshStandardMaterial map={wallTextures.left} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[4, 3, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[8, 6, 0.2]} />
        <meshStandardMaterial map={wallTextures.right} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 8]} />
        <meshStandardMaterial map={wallTextures.ceiling} roughness={0.5} />
      </mesh>
      <mesh position={[0, 3, 4]} receiveShadow>
        <boxGeometry args={[8, 6, 0.2]} />
        <meshStandardMaterial map={wallTextures.front} roughness={0.5} metalness={0.1} />
      </mesh>

      {/* Dim lights */}
      <mesh position={[0, 5.8, 0]}>
        <boxGeometry args={[0.8, 0.08, 0.3]} />
        <meshStandardMaterial color="#cccccc" emissive="#cccccc" emissiveIntensity={0.4} />
      </mesh>

      {/* Table */}
      <TrainingTable position={[0, 0, -1]} />

      {/* Cup on table */}
      <Cup id="epilogue_cup" position={[0, 0.82, -1]} color="#d0d0d0" />

      {/* Cup zone */}
      <TargetZone id="cup_zone" position={[0, 0.01, -0.5]} size={[0.5, 0.5]} />

      {/* Floor line */}
      <TargetZone id="start_line" position={[0, 0.01, 1.5]} size={[0.8, 0.3]} color="#ffcc00" />

      {/* Counter screen */}
      <ScreenPanel
        id="counter_screen"
        position={[0, 4, -3.85]}
        width={2}
        height={0.8}
        text="10,000 / 10,000"
        color="#ffcc00"
        bgColor="#111100"
      />

      {/* Robot that takes the cup — positioned near the table */}
      <RobotDummy id="final_robot" position={[2, 0, -1]} color="#8899aa" animation="pickup" />

      {/* New robot student entering from door — visible during epilogue */}
      <RobotDummy id="new_student"
        position={[0, 0, 3.2]}
        color="#99bbcc"
        animation={epilogueActive ? 'walk' : 'idle'}
        visible
      />

      {/* Numbered cups on shelves — training artifacts */}
      {[[-3, 0.75, -3], [-3.2, 0.75, -3.3], [-2.8, 0.75, -2.7], [-3.5, 0.3, -3.5]].map((pos, i) => (
        <Cup key={`labeled_cup_${i}`} id={`labeled_cup_${i}`} position={[pos[0], pos[1], pos[2]]} color="#c8c8c8" />
      ))}

      {/* Camera */}
      <CameraProp position={[0, 3.5, 3.5]} lookAt={[0, 0.8, -1]} active />
      <CameraProp position={[-3.5, 3, -3]} lookAt={[0, 0.8, -1]} active />

      {/* Slogans — overwhelming, final irony */}
      <SloganPoster position={[0, 3, -3.85]} variant="giant" />
      <SloganPoster position={[-3.8, 2, 0]} rotation={[0, Math.PI / 2, 0]} variant="wall" />
      <SloganPoster position={[3.8, 2, 0]} rotation={[0, -Math.PI / 2, 0]} variant="wall" />
      <SloganPoster position={[0, 0.02, 0]} variant="floor" />

      {/* Grad count screen */}
      <ScreenPanel
        position={[-3.85, 3, 0]}
        rotation={[0, Math.PI / 2, 0]}
        width={1.5}
        height={1}
        text="毕业人数\n10,000"
        color="#44ff88"
        bgColor="#001100"
        glitch
      />

      {/* Action replay screen — shows player's first action */}
      <ScreenPanel
        position={[-3.85, 1.5, 0]}
        rotation={[0, Math.PI / 2, 0]}
        width={1.2}
        height={0.6}
        text="动作回放\n#1 拿起杯子"
        color="#ffcc44"
        bgColor="#111100"
      />

      {/* Wall slogan */}
      <ScreenPanel
        position={[0, 5, 3.85]}
        rotation={[0, Math.PI, 0]}
        width={2.5}
        height={0.8}
        text="每一次重复\n都会让你更接近人类"
        color="#666666"
        bgColor="#111111"
      />
    </group>
  );
}
