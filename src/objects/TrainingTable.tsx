import * as THREE from 'three';

interface TrainingTableProps {
  position?: [number, number, number];
  color?: string;
  size?: [number, number, number];
}

export default function TrainingTable({
  position = [0, 0, 0],
  color = '#e8e0d0',
  size = [1.2, 0.05, 0.8],
}: TrainingTableProps) {
  return (
    <group position={position}>
      {/* Table top */}
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} metalness={0.05} roughness={0.6} />
      </mesh>
      {/* Legs */}
      {[[-0.5, 0.35, -0.3], [0.5, 0.35, -0.3], [-0.5, 0.35, 0.3], [0.5, 0.35, 0.3]].map((pos, i) => (
        <mesh key={i} position={[pos[0], pos[1], pos[2]]} castShadow>
          <boxGeometry args={[0.05, 0.7, 0.05]} />
          <meshStandardMaterial color="#888888" metalness={0.4} roughness={0.5} />
        </mesh>
      ))}
      {/* Marking zone on top */}
      <mesh position={[0, 0.78, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.25, 0.25]} />
        <meshBasicMaterial color="#4488ff" side={THREE.DoubleSide} transparent opacity={0.3} />
      </mesh>
    </group>
  );
}
