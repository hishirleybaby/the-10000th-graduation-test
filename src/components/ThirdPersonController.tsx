import { useRef, useEffect, useState, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../stores/gameStore';
import { useSettingsStore } from '../stores/settingsStore';
import { interactionSystem } from '../systems/interactionSystem';
import { playSfx } from '../systems/audioSystem';
import RobotFemale from '../objects/RobotFemale';

const PLAYER_HEIGHT = 0;
const CAMERA_DISTANCE = 2.5;
const CAMERA_HEIGHT = 1.4;
const CAMERA_SMOOTH = 0.1;
const ROBOT_SCALE = 0.7;

// Export player position ref for interaction system
export const playerPosRef = { current: new THREE.Vector3(0, 0, 3) };
export const playerRotRef = { current: 0 };

export default function ThirdPersonController() {
  const { camera, gl } = useThree();
  const abilities = useGameStore((s) => s.playerAbilities);
  const settings = useSettingsStore();
  const isPaused = useGameStore((s) => s.currentTaskId === null);

  const keys = useRef<Set<string>>(new Set());
  const playerPos = useRef(new THREE.Vector3(0, 0, 3));
  const playerRot = useRef(0); // Y rotation in radians
  const velocity = useRef(new THREE.Vector3());
  const isLocked = useRef(false);
  const footstepTimer = useRef(0);
  const robotRef = useRef<THREE.Group>(null);
  const targetCamPos = useRef(new THREE.Vector3());
  const targetCamLook = useRef(new THREE.Vector3());
  const cameraYaw = useRef(0);
  const cameraPitch = useRef(0.3); // Slight top-down angle

  // Boundaries
  const boundaries = useRef([
    { min: new THREE.Vector3(-4.8, 0, -4.8), max: new THREE.Vector3(4.8, 3, 4.8) },
  ]);

  // Pointer lock + mouse look
  useEffect(() => {
    const canvas = gl.domElement;

    const onPointerLockChange = () => {
      isLocked.current = document.pointerLockElement === canvas;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      keys.current.add(e.code);
      if (e.code === 'Escape' && isLocked.current) {
        document.exitPointerLock();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.current.delete(e.code);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isLocked.current) return;
      const sens = settings.mouseSensitivity * 0.003;
      cameraYaw.current -= e.movementX * sens;
      cameraPitch.current = Math.max(-0.2, Math.min(1.2, cameraPitch.current + e.movementY * sens));
    };

    document.addEventListener('pointerlockchange', onPointerLockChange);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('mousemove', onMouseMove);

    return () => {
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('mousemove', onMouseMove);
    };
  }, [camera, gl, settings.mouseSensitivity]);

  // Update boundaries
  useEffect(() => {
    const chapter = useGameStore.getState().currentChapter;
    if (chapter === 'chapter3') {
      boundaries.current = [{ min: new THREE.Vector3(-7.5, 0, -7.5), max: new THREE.Vector3(7.5, 3, 7.5) }];
    } else if (chapter === 'chapter3b') {
      boundaries.current = [{ min: new THREE.Vector3(-5.8, 0, -5.8), max: new THREE.Vector3(5.8, 3, 5.8) }];
    } else if (chapter === 'chapter6') {
      boundaries.current = [{ min: new THREE.Vector3(-2.7, 0, -14), max: new THREE.Vector3(2.7, 3, 13) }];
    } else {
      boundaries.current = [{ min: new THREE.Vector3(-4.8, 0, -4.8), max: new THREE.Vector3(4.8, 3, 4.8) }];
    }
  }, [useGameStore.getState().currentChapter]);

  // Sync robot visual position every frame
  useFrame(() => {
    if (robotRef.current) {
      robotRef.current.position.copy(playerPos.current);
      robotRef.current.rotation.y = playerRot.current;
    }
  });

  useFrame((_, delta) => {
    if (!isLocked.current) return;

    const moveSpeed = abilities.moveSpeed * (abilities.sprintUnlocked && keys.current.has('ShiftLeft') ? 1.6 : 1);
    const inputDelay = abilities.inputDelay || 0;
    const effectiveDelta = Math.min(delta * (1 - inputDelay * 0.5), 0.1);

    // Player rotation follows camera yaw when moving
    const moveDir = new THREE.Vector3();
    const forward = new THREE.Vector3(Math.sin(cameraYaw.current), 0, Math.cos(cameraYaw.current)).normalize();
    const right = new THREE.Vector3(Math.cos(cameraYaw.current), 0, -Math.sin(cameraYaw.current)).normalize();

    if (keys.current.has('KeyW')) moveDir.add(forward);
    if (keys.current.has('KeyS')) moveDir.sub(forward);
    if (keys.current.has('KeyA')) moveDir.add(right);
    if (keys.current.has('KeyD')) moveDir.sub(right);

    const isMoving = moveDir.length() > 0.1;
    moveDir.normalize();

    if (isMoving) {
      // Rotate player to face movement direction
      const targetRot = Math.atan2(moveDir.x, moveDir.z);
      // Smooth rotation
      let diff = targetRot - playerRot.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      playerRot.current += diff * 0.15;

      velocity.current.x = moveDir.x * moveSpeed * effectiveDelta * 10;
      velocity.current.z = moveDir.z * moveSpeed * effectiveDelta * 10;

      footstepTimer.current -= delta;
      if (footstepTimer.current <= 0) {
        footstepTimer.current = 0.35 / moveSpeed;
        playSfx('footstep');
      }
    } else {
      velocity.current.x *= 0.8;
      velocity.current.z *= 0.8;
    }

    // Move player
    playerPos.current.x += velocity.current.x * delta;
    playerPos.current.z += velocity.current.z * delta;

    // Clamp
    const bounds = boundaries.current[0];
    playerPos.current.x = Math.max(bounds.min.x + 0.4, Math.min(bounds.max.x - 0.4, playerPos.current.x));
    playerPos.current.z = Math.max(bounds.min.z + 0.4, Math.min(bounds.max.z - 0.4, playerPos.current.z));
    playerPos.current.y = 0;

    // Sync exported refs
    playerPosRef.current.copy(playerPos.current);
    playerRotRef.current = playerRot.current;

    // Update interaction system (EVA head at ~1.25 when scaled 0.7)
    const headPos = playerPos.current.clone();
    headPos.y = 1.25;
    const lookDir = new THREE.Vector3(Math.sin(playerRot.current), 0, Math.cos(playerRot.current));
    interactionSystem.checkProximity(headPos, lookDir, abilities.interactRange);

    // Camera follows behind player
    const camDist = CAMERA_DISTANCE;
    const camHeight = CAMERA_HEIGHT;
    const camYaw = cameraYaw.current;
    const camPitch = cameraPitch.current;

    targetCamPos.current.set(
      playerPos.current.x - Math.sin(camYaw) * camDist * Math.cos(camPitch),
      playerPos.current.y + camHeight + Math.sin(camPitch) * camDist,
      playerPos.current.z - Math.cos(camYaw) * camDist * Math.cos(camPitch),
    );

    targetCamLook.current.set(
      playerPos.current.x,
      playerPos.current.y + 1.2,
      playerPos.current.z,
    );

    camera.position.lerp(targetCamPos.current, CAMERA_SMOOTH);
    camera.lookAt(
      camera.position.x + (targetCamLook.current.x - camera.position.x) * 1.5,
      targetCamLook.current.y,
      camera.position.z + (targetCamLook.current.z - camera.position.z) * 1.5,
    );
  });

  const anim = velocity.current.length() > 0.02 ? 'walk' : 'idle';

  return (
    <group ref={robotRef} position={playerPos.current.toArray() as [number, number, number]} rotation={[0, playerRot.current, 0]} scale={ROBOT_SCALE}>
      <RobotFemale position={[0, 0, 0]} animation={anim} isPlayer visible />
    </group>
  );
}

export function lockPointer(domElement?: HTMLElement) {
  const el = domElement || document.querySelector('canvas');
  if (el) el.requestPointerLock();
}

export function unlockPointer() {
  if (document.pointerLockElement) document.exitPointerLock();
}
