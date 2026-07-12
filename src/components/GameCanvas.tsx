import { Canvas } from '@react-three/fiber';
import { useGameStore } from '../stores/gameStore';
import { chapterConfigs } from '../data/chapters';
import ThirdPersonController from './ThirdPersonController';
import InteractionHandler from './InteractionHandler';
import EpilogueCameraEffect from './EpilogueCameraEffect';
import { TrainingRoom, WarehouseRoom, AdvancedRoom, MaintenanceCorridor, FinalRoom } from '../scenes';
import { useMemo } from 'react';
import * as THREE from 'three';

function SceneSwitcher() {
  const chapter = useGameStore((s) => s.currentChapter);

  const scene = useMemo(() => {
    switch (chapter) {
      case 'chapter1':
      case 'chapter2':
      case 'chapter4':
      case 'chapter5':
        return <TrainingRoom key={chapter} />;
      case 'chapter3':
        return <WarehouseRoom />;
      case 'chapter3b':
        return <AdvancedRoom />;
      case 'chapter6':
        return <MaintenanceCorridor />;
      case 'epilogue':
        return <FinalRoom />;
      default:
        return <TrainingRoom />;
    }
  }, [chapter]);

  return (
    <>
      {scene}
      <InteractionHandler />
    </>
  );
}

function LightingController() {
  const chapter = useGameStore((s) => s.currentChapter);
  const config = chapterConfigs[chapter] ?? chapterConfigs.chapter1;
  const isDark = chapter === 'chapter4' || chapter === 'chapter5' || chapter === 'chapter6' || chapter === 'epilogue';

  return (
    <>
      <ambientLight color={config.ambientLight.color} intensity={config.ambientLight.intensity * (isDark ? 0.6 : 1)} />
      <directionalLight
        position={[5, 10, 5]}
        intensity={isDark ? 0.3 : 0.6}
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <fog attach="fog" args={[config.fogColor, config.fogNear, config.fogFar]} />
    </>
  );
}

function EpilogueCameraEffectHook() {
  const epilogueActive = useGameStore((s) => s.epilogueCameraActive);
  return <EpilogueCameraEffect active={epilogueActive} />;
}

export default function GameCanvas() {
  return (
    <div style={{ width: '100vw', height: '100vh', position: 'fixed', top: 0, left: 0 }}>
      <Canvas
        camera={{
          fov: 85,
          near: 0.1,
          far: 80,
          position: [0, 3, 6],
        }}
        shadows
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor('#fff5f5');
        }}
      >
        <LightingController />
        <SceneSwitcher />
        <ThirdPersonController />
        <EpilogueCameraEffectHook />
      </Canvas>
    </div>
  );
}
