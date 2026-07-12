import { useMemo } from 'react';
import * as THREE from 'three';
import { ScreenPanel, RobotDummy, CameraProp } from '../objects';
import SloganPoster from '../objects/SloganPoster';

export default function MaintenanceCorridor() {
  const floorTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#333333';
    ctx.fillRect(0, 0, 256, 256);
    // Metal grating
    ctx.strokeStyle = '#444444';
    ctx.lineWidth = 2;
    for (let i = 0; i < 256; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 8);
    return tex;
  }, []);

  return (
    <group>
      {/* === Floor === */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[6, 30]} />
        <meshStandardMaterial map={floorTexture} roughness={0.9} metalness={0.3} />
      </mesh>

      {/* === Corridor walls === */}
      <mesh position={[-3, 3, 0]} receiveShadow>
        <boxGeometry args={[0.3, 6, 30]} />
        <meshStandardMaterial color="#555555" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[3, 3, 0]} receiveShadow>
        <boxGeometry args={[0.3, 6, 30]} />
        <meshStandardMaterial color="#555555" roughness={0.5} metalness={0.4} />
      </mesh>

      {/* Exposed steel framework */}
      {[0, 2, 4, 6, 8, -2, -4, -6, -8, -10].map((z, i) => (
        <mesh key={i} position={[-2.8, 3, z]}>
          <boxGeometry args={[0.1, 6, 0.1]} />
          <meshStandardMaterial color="#666666" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      {[0, 2, 4, 6, 8, -2, -4, -6, -8, -10].map((z, i) => (
        <mesh key={i + 100} position={[2.8, 3, z]}>
          <boxGeometry args={[0.1, 6, 0.1]} />
          <meshStandardMaterial color="#666666" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}

      {/* Cross beams */}
      {[-9, -5, -1, 3, 7].map((z, i) => (
        <mesh key={i + 200} position={[0, 5.5, z]}>
          <boxGeometry args={[5.8, 0.1, 0.1]} />
          <meshStandardMaterial color="#666666" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}

      {/* === Ceiling pipes === */}
      {[-8, -4, 0, 4, 8].map((z, i) => (
        <mesh key={i} position={[0, 5.5, z]} rotation={[0, 0, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 5.5, 8]} />
          <meshStandardMaterial color="#666666" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}

      {/* === Training set walls (back of training room) === */}
      {/* These are the backs of the training room walls — exposed scaffolding */}
      <group position={[0, 3, 8]}>
        {/* Fake wall panel */}
        <mesh position={[-2, 0, 0]}>
          <boxGeometry args={[2, 4, 0.05]} />
          <meshStandardMaterial color="#e8e8e8" roughness={0.8} />
        </mesh>
        <mesh position={[2, 0, 0]}>
          <boxGeometry args={[2, 4, 0.05]} />
          <meshStandardMaterial color="#e8e8e8" roughness={0.8} />
        </mesh>
        {/* Metal supports behind */}
        <mesh position={[0, 0, -0.15]}>
          <boxGeometry args={[5, 0.05, 0.05]} />
          <meshStandardMaterial color="#666666" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[-2, 0, -0.15]}>
          <boxGeometry args={[0.05, 4, 0.05]} />
          <meshStandardMaterial color="#666666" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[2, 0, -0.15]}>
          <boxGeometry args={[0.05, 4, 0.05]} />
          <meshStandardMaterial color="#666666" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>

      {/* === Fake props: hospital bed, home scene elements === */}
      {/* Fake window */}
      <group position={[-2.5, 2.5, -3]}>
        <mesh>
          <boxGeometry args={[1.2, 1, 0.05]} />
          <meshStandardMaterial color="#888888" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[1, 0.8]} />
          <meshBasicMaterial color="#8899cc" transparent opacity={0.5} />
        </mesh>
        {/* Label */}
        <ScreenPanel
          position={[0, -0.8, 0.1]}
          width={1.4}
          height={0.3}
          text="场景道具：家庭窗"
          color="#888888"
          bgColor="#222222"
        />
      </group>

      {/* Hospital bed mockup */}
      <group position={[2.5, 0.5, -6]}>
        <mesh>
          <boxGeometry args={[1.5, 0.1, 0.5]} />
          <meshStandardMaterial color="#aaaaaa" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[1.5, 0.05, 0.5]} />
          <meshStandardMaterial color="#dddddd" roughness={0.9} />
        </mesh>
        <ScreenPanel
          position={[0, -0.4, 0.3]}
          width={1.4}
          height={0.3}
          text="场景道具：医院床"
          color="#888888"
          bgColor="#222222"
        />
      </group>

      {/* === Damaged robots === */}
      <RobotDummy id="broken_robot_1" position={[-2, 0, 0]} color="#665544" animation="idle" scale={0.8} />
      {/* Robot repeating player's action */}
      <RobotDummy id="replay_robot_1" position={[2, 0, -2]} color="#8899aa" animation="pickup" />

      {/* Pile of discarded robots */}
      {[[-2.3, 0, -4], [-1.8, 0.3, -4.2], [-2, 0, -4.5]].map((pos, i) => (
        <group key={i} position={[pos[0], pos[1], pos[2]]} rotation={[Math.random() * 0.5, 0, Math.random() * 0.5]}>
          <mesh>
            <boxGeometry args={[0.3, 0.2, 0.2]} />
            <meshStandardMaterial color="#665544" metalness={0.4} roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* === Slogans EVERYWHERE === */}
      <SloganPoster position={[-2.7, 2, -8]} rotation={[0, Math.PI / 2, 0]} variant="giant" />
      <SloganPoster position={[2.7, 3, -4]} rotation={[0, -Math.PI / 2, 0]} variant="wall" />
      <SloganPoster position={[-2.7, 1, 2]} rotation={[0, Math.PI / 2, 0]} variant="wall" />
      <SloganPoster position={[0, 0.02, -6]} variant="floor" />
      <SloganPoster position={[0, 0.02, 4]} variant="floor" />
      <SloganPoster position={[0, 4, -12]} variant="floating" />

      {/* === Data screens === */}
      <ScreenPanel
        id="factory_terminal"
        position={[0, 3.5, -10]}
        width={2.5}
        height={1.5}
        text="动作样本：10,000\n轨迹数据：已归档\n任务成功率：归档中\n学生人格：临时测试接口\n训练对象：人类操作决策\n目标：采集行为数据"
        color="#ff6644"
        bgColor="#220000"
      />
      <ScreenPanel
        position={[-2, 4, -12]}
        width={2}
        height={1.2}
        text="已归档训练样本\n10,000 / 10,000\n目标能力已迁移"
        color="#44ff88"
        bgColor="#002200"
      />
      <ScreenPanel
        position={[2, 4, -12]}
        width={2}
        height={1.2}
        text="当前批次\n异常行为采集\n服从 / 挫败 / 偏离"
        color="#ffaa44"
        bgColor="#221100"
      />

      {/* === Cameras everywhere === */}
      <CameraProp position={[0, 4, 0]} lookAt={[0, 1, -15]} active />
      <CameraProp position={[-2.5, 3, -5]} lookAt={[0, 1, 0]} active />
      <CameraProp position={[2.5, 3, -7]} lookAt={[0, 1, 0]} active />

      {/* === Silhouette workers in distance === */}
      <group position={[0, 1.5, -14]}>
        {/* Simple silhouette using flat plane */}
        <mesh position={[-1.5, 0, 0]}>
          <boxGeometry args={[0.4, 1.8, 0.01]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.8} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.4, 1.8, 0.01]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.8} />
        </mesh>
        <mesh position={[1.5, 0, 0]}>
          <boxGeometry args={[0.4, 1.8, 0.01]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.8} />
        </mesh>
      </group>

      {/* === Path back marker === */}
      <ScreenPanel
        position={[0, 2, 10]}
        rotation={[0, Math.PI, 0]}
        width={1.2}
        height={0.6}
        text="返回训练室"
        color="#ff6644"
        bgColor="#220000"
      />

      {/* === Labeled cups === */}
      {[[-1.5, 0.5, -1], [-1.8, 0.5, -1.2], [-1.2, 0.5, -0.8]].map((pos, i) => (
        <group key={i} position={[pos[0], pos[1], pos[2]]}>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.08, 0.07, 0.25, 16]} />
            <meshStandardMaterial color="#dddddd" metalness={0.1} roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Number labels floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.5, 0.01, -1]}>
        <planeGeometry args={[0.4, 0.2]} />
        <meshBasicMaterial color="#ffcc00" side={THREE.DoubleSide} transparent opacity={0.5} />
      </mesh>
    </group>
  );
}
