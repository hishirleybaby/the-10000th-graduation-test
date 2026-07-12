import { useMemo } from 'react';
import * as THREE from 'three';
import { BoxObject, CameraProp, ScreenPanel, TargetZone, RobotDummy } from '../objects';
import SloganPoster from '../objects/SloganPoster';
import { getWallTextures } from '../systems/textureSystem';

export default function WarehouseRoom() {
  const wallTextures = useMemo(() => getWallTextures(), []);

  const floorTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#f5f0e0';
    ctx.fillRect(0, 0, 512, 512);
    // Yellow safety lines
    ctx.strokeStyle = '#ccaa00';
    ctx.lineWidth = 4;
    ctx.setLineDash([20, 10]);
    ctx.beginPath();
    ctx.moveTo(256, 0);
    ctx.lineTo(256, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 256);
    ctx.lineTo(512, 256);
    ctx.stroke();
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 5);
    return tex;
  }, []);

  return (
    <group>
      {/* === Floor === */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial map={floorTexture} roughness={0.7} />
      </mesh>

      {/* === Walls === */}
      <mesh position={[0, 5, -8]} receiveShadow>
        <boxGeometry args={[16, 10, 0.3]} />
        <meshStandardMaterial map={wallTextures.back} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[0, 5, 8]} receiveShadow>
        <boxGeometry args={[16, 10, 0.3]} />
        <meshStandardMaterial map={wallTextures.front} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[-8, 5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[16, 10, 0.3]} />
        <meshStandardMaterial map={wallTextures.left} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[8, 5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[16, 10, 0.3]} />
        <meshStandardMaterial map={wallTextures.right} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[0, 10, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={wallTextures.ceiling} roughness={0.5} />
      </mesh>

      {/* === Ceiling lights === */}
      {[[-4, 9.5, -4], [4, 9.5, -4], [0, 9.5, 4], [-4, 9.5, 4], [4, 9.5, 4]].map((pos, i) => (
        <mesh key={i} position={[pos[0], pos[1], pos[2]]}>
          <boxGeometry args={[1.5, 0.1, 0.5]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.2} />
        </mesh>
      ))}

      {/* === Shelves === */}
      {[-5, -2, 1, 4].map((sx, si) => (
        <group key={si} position={[sx, 0, -5]}>
          {[0, 1.2, 2.4].map((sy, ssi) => (
            <mesh key={ssi} position={[0, sy + 0.6, 0]} castShadow>
              <boxGeometry args={[2, 0.05, 0.8]} />
              <meshStandardMaterial color="#999999" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
          {/* Uprights */}
          {[-1, 0, 1].map((uz, sui) => (
            <mesh key={sui} position={[0, 1.5, uz * 0.35]}>
              <boxGeometry args={[0.05, 3, 0.05]} />
              <meshStandardMaterial color="#777777" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}

      {/* === Boxes === */}
      <BoxObject id="box_1" position={[-4, 0.4, -2]} color="#c49040" size={[0.5, 0.5, 0.5]} />
      <BoxObject id="box_2" position={[-3, 0.4, -3]} color="#a08050" size={[0.5, 0.5, 0.5]} />
      <BoxObject id="box_3" position={[-4, 0.4, -4]} color="#c49040" size={[0.5, 0.5, 0.5]} />

      {/* === Box placement zones === */}
      <TargetZone id="box_zone" position={[4, 0.01, -2]} size={[1.5, 1.5]} color="#44ff44" />
      <TargetZone id="box_zone_2" position={[4, 0.01, -3]} size={[1.5, 1.5]} color="#44ff44" />
      <TargetZone id="box_zone_3" position={[4, 0.01, -4]} size={[1.5, 1.5]} color="#44ff44" />

      {/* === Floor route lines === */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -3]}>
        <planeGeometry args={[0.15, 8]} />
        <meshBasicMaterial color="#ccaa00" side={THREE.DoubleSide} />
      </mesh>

      {/* === Leaderboard screen === */}
      <ScreenPanel
        id="leaderboard_screen"
        position={[0, 6, 7.8]}
        rotation={[0, Math.PI, 0]}
        width={3}
        height={2}
        text="排行榜\n1. 学生 #4096\n2. 学生 #2048\n3. 学生 #1024"
        color="#ffcc00"
        bgColor="#111100"
      />

      {/* === Company screen === */}
      <ScreenPanel
        position={[-7.8, 4, 4]}
        rotation={[0, Math.PI / 2, 0]}
        width={2}
        height={1.2}
        text="具身智能工厂\nEMBODIED AI FACTORY\n动作即数据"
        color="#44ff88"
        bgColor="#001100"
      />

      {/* === Robots === */}
      <RobotDummy id="robot_1" position={[5, 0, -5]} color="#8899aa" animation="idle" />
      <RobotDummy id="robot_2" position={[6, 0, -3]} color="#99aabb" animation="walk" />
      <RobotDummy id="robot_3" position={[-6, 0, -1]} color="#8899aa" animation="pickup" />

      {/* === Slogan Posters === */}
      <SloganPoster position={[0, 4, -7.8]} variant="wall" />
      <SloganPoster position={[-7.8, 2, 2]} rotation={[0, Math.PI / 2, 0]} variant="wall" />
      <SloganPoster position={[0, 0.02, 3]} variant="floor" />

      {/* === Cameras === */}
      <CameraProp position={[-5, 6, 0]} lookAt={[0, 1, -3]} active />
      <CameraProp position={[5, 6, 0]} lookAt={[0, 1, -3]} active />
      <CameraProp position={[0, 6, -6]} lookAt={[0, 1, 0]} active />

      {/* === Yellow safety markers on floor === */}
      {[[-4, 0.01, 0], [4, 0.01, 0], [0, 0.01, -3], [0, 0.01, 3]].map((pos, i) => (
        <mesh key={i} position={[pos[0], pos[1], pos[2]]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1, 0.1]} />
          <meshBasicMaterial color="#ccaa00" side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}
