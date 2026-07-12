import { useMemo } from 'react';
import * as THREE from 'three';
import { Cup, BoxObject, CameraProp, ScreenPanel, TargetZone, RobotDummy } from '../objects';
import SloganPoster from '../objects/SloganPoster';
import { getWallTextures } from '../systems/textureSystem';

export default function AdvancedRoom() {
  const wallTextures = useMemo(() => getWallTextures(), []);

  const floorTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#f8f0e0';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(100, 100, 180, 0.2)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 512; i += 32) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 5);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial map={floorTexture} roughness={0.7} />
      </mesh>

      {/* Walls */}
      <mesh position={[0, 4, -6]} receiveShadow>
        <boxGeometry args={[12, 8, 0.2]} />
        <meshStandardMaterial map={wallTextures.back} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[-6, 4, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[12, 8, 0.2]} />
        <meshStandardMaterial map={wallTextures.left} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[6, 4, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[12, 8, 0.2]} />
        <meshStandardMaterial map={wallTextures.right} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[0, 8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial map={wallTextures.ceiling} roughness={0.5} />
      </mesh>
      <mesh position={[0, 4, 6]} receiveShadow>
        <boxGeometry args={[12, 8, 0.2]} />
        <meshStandardMaterial map={wallTextures.front} roughness={0.5} metalness={0.1} />
      </mesh>

      {/* Ceiling lights */}
      {[[-3, 7.5, -3], [3, 7.5, -3], [0, 7.5, 3]].map((pos, i) => (
        <mesh key={i} position={[pos[0], pos[1], pos[2]]}>
          <boxGeometry args={[1.5, 0.1, 0.5]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.4} />
        </mesh>
      ))}

      {/* === COLOR SORTING AREA === */}
      {/* Table with 3 colored cups */}
      <mesh position={[-3, 0.75, -3]} receiveShadow>
        <boxGeometry args={[1.8, 0.05, 0.8]} />
        <meshStandardMaterial color="#f0e8d8" roughness={0.6} />
      </mesh>
      {[[-3, 0.75, -3], [-3, 0.75, -3], [-3, 0.75, -3], [-3, 0.75, -3]].map((_, i) => null)}

      {/* Colored cups on the table */}
      <Cup id="cup_red" position={[-3.4, 0.82, -3.2]} color="#ee6666" />
      <Cup id="cup_blue" position={[-3, 0.82, -3.2]} color="#6688ee" />
      <Cup id="cup_green" position={[-2.6, 0.82, -3.2]} color="#66cc66" />

      {/* Color-matched target zones on another table */}
      <mesh position={[3, 0.75, -3]} receiveShadow>
        <boxGeometry args={[1.8, 0.05, 0.8]} />
        <meshStandardMaterial color="#f0e8d8" roughness={0.6} />
      </mesh>
      <TargetZone id="color_zone_red" position={[3.4, 0.79, -3.2]} size={[0.25, 0.25]} color="#ff6666" />
      <TargetZone id="color_zone_blue" position={[3, 0.79, -3.2]} size={[0.25, 0.25]} color="#6688ff" />
      <TargetZone id="color_zone_green" position={[2.6, 0.79, -3.2]} size={[0.25, 0.25]} color="#66ff66" />

      {/* === BUTTON PANEL AREA === */}
      <mesh position={[0, 1.5, 5.5]} receiveShadow>
        <boxGeometry args={[1.5, 1, 0.1]} />
        <meshStandardMaterial color="#333344" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Red button */}
      <mesh position={[-0.4, 1.5, 5.6]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.04, 16]} />
        <meshStandardMaterial color="#ff3333" emissive="#ff0000" emissiveIntensity={0.5} />
      </mesh>
      <TargetZone id="button_red" position={[-0.4, 1.52, 5.55]} size={[0.25, 0.25]} color="#ff4444" />

      {/* Blue button */}
      <mesh position={[0, 1.5, 5.6]}>
        <cylinderGeometry args={[0.08, 0.08, 0.04, 16]} />
        <meshStandardMaterial color="#3333ff" emissive="#0000ff" emissiveIntensity={0.5} />
      </mesh>
      <TargetZone id="button_blue" position={[0, 1.52, 5.55]} size={[0.25, 0.25]} color="#4444ff" />

      {/* Green button */}
      <mesh position={[0.4, 1.5, 5.6]}>
        <cylinderGeometry args={[0.08, 0.08, 0.04, 16]} />
        <meshStandardMaterial color="#33ff33" emissive="#00ff00" emissiveIntensity={0.5} />
      </mesh>
      <TargetZone id="button_green" position={[0.4, 1.52, 5.55]} size={[0.25, 0.25]} color="#44ff44" />

      {/* Screen near buttons */}
      <ScreenPanel
        position={[0, 2.8, 5.4]}
        width={1.5} height={0.7}
        text="按顺序激活\n红 → 蓝 → 绿"
        color="#ffcc44"
      />

      {/* === ROBOT ZONE AREA === */}
      <RobotDummy id="adv_robot_1" position={[0, 0, -1]} color="#8899aa" animation="idle" />
      <RobotDummy id="adv_robot_2" position={[-1, 0, -2]} color="#99aabb" animation="walk" />

      {/* Boxes */}
      <BoxObject id="adv_box_a" position={[-4, 0.4, 0]} color="#c49040" size={[0.4, 0.4, 0.4]} />
      <BoxObject id="adv_box_b" position={[-4, 0.4, 1]} color="#a08050" size={[0.4, 0.4, 0.4]} />

      {/* Robot zones */}
      <TargetZone id="robot_zone_a" position={[0, 0.01, -1]} size={[0.7, 0.7]} color="#ffaa44" />
      <TargetZone id="robot_zone_b" position={[-1, 0.01, -2]} size={[0.7, 0.7]} color="#ffaa44" />

      {/* Wall screens */}
      <ScreenPanel
        id="adv_screen"
        position={[0, 5, -5.85]}
        width={3} height={1.5}
        text="综合能力考核中心\nSORT · SEQUENCE · SYNC"
        color="#44ffaa"
        bgColor="#001100"
      />

      <ScreenPanel
        position={[0, 3, 5.85]}
        rotation={[0, Math.PI, 0]}
        width={2.5} height={1}
        text="你的动作将作为\n新一代系统的训练基准"
        color="#ffcc00"
      />

      {/* Slogan Posters — multiple, aggressive */}
      <SloganPoster position={[0, 5, -5.85]} variant="wall" />
      <SloganPoster position={[-5.8, 3, 0]} rotation={[0, Math.PI / 2, 0]} variant="wall" />
      <SloganPoster position={[-2, 3.5, -0.5]} variant="floating" />
      <SloganPoster position={[2, 2, 0]} variant="floating" />

      {/* Cameras */}
      <CameraProp position={[-4, 4, 0]} lookAt={[0, 1, 0]} active />
      <CameraProp position={[4, 4, 0]} lookAt={[0, 1, 0]} active />
      <CameraProp position={[0, 4, -4]} lookAt={[0, 1, 0]} active />
    </group>
  );
}
