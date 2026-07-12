import { useRef, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../stores/gameStore';
import { useSettingsStore } from '../stores/settingsStore';
import { interactionSystem } from '../systems/interactionSystem';
import { playSfx } from '../systems/audioSystem';

const GRAVITY = -9.8;
const PLAYER_HEIGHT = 1.7;
const PLAYER_RADIUS = 0.3;

export interface FPSControllerHandle {
  resetPosition: (pos?: [number, number, number]) => void;
  getPosition: () => THREE.Vector3;
  getDirection: () => THREE.Vector3;
  isMoving: () => boolean;
}

const FirstPersonController = () => {
  const { camera, gl } = useThree();
  const abilities = useGameStore((s) => s.playerAbilities);
  const settings = useSettingsStore();
  const isPaused = useGameStore((s) => s.currentTaskId === null);

  const keys = useRef<Set<string>>(new Set());
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const isLocked = useRef(false);
  const isMoving = useRef(false);
  const footstepTimer = useRef(0);

  // Collision boundaries (simple AABB)
  const boundaries = useRef([
    { min: new THREE.Vector3(-4.8, 0, -4.8), max: new THREE.Vector3(4.8, 3, 4.8) }, // training room
  ]);

  const [isLockedUI, setIsLockedUI] = useState(false);

  // Set up pointer lock
  useEffect(() => {
    const canvas = gl.domElement;

    const onPointerLockChange = () => {
      isLocked.current = document.pointerLockElement === canvas;
      setIsLockedUI(isLocked.current);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      keys.current.add(e.code);
      if (e.code === 'Escape') {
        if (isLocked.current) {
          document.exitPointerLock();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.current.delete(e.code);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isLocked.current) return;
      const sens = settings.mouseSensitivity * 0.002;
      euler.current.setFromQuaternion(camera.quaternion);
      euler.current.y -= e.movementX * sens;
      euler.current.x -= e.movementY * sens;
      euler.current.x = Math.max(-Math.PI / 2.1, Math.min(Math.PI / 2.1, euler.current.x));
      camera.quaternion.setFromEuler(euler.current);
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

  // Update boundaries based on chapter
  useEffect(() => {
    const chapter = useGameStore.getState().currentChapter;
    if (chapter === 'chapter3') {
      boundaries.current = [{ min: new THREE.Vector3(-7.5, 0, -7.5), max: new THREE.Vector3(7.5, 3, 7.5) }];
    } else if (chapter === 'chapter6') {
      boundaries.current = [{ min: new THREE.Vector3(-2.7, 0, -14), max: new THREE.Vector3(2.7, 3, 13) }];
    } else {
      boundaries.current = [{ min: new THREE.Vector3(-4.8, 0, -4.8), max: new THREE.Vector3(4.8, 3, 4.8) }];
    }
  }, [useGameStore.getState().currentChapter]);

  // Movement loop
  useFrame((_, delta) => {
    if (!isLocked.current) return;

    const moveSpeed = abilities.moveSpeed * (abilities.sprintUnlocked && keys.current.has('ShiftLeft') ? 1.8 : 1);
    const inputDelay = abilities.inputDelay || 0;

    // Apply input delay for chapter 4+
    const effectiveDelta = delta * (1 - inputDelay * 0.5);

    // Get movement direction relative to camera
    direction.current.set(0, 0, 0);

    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    forward.y = 0;
    forward.normalize();

    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    right.y = 0;
    right.normalize();

    if (keys.current.has('KeyW')) direction.current.add(forward);
    if (keys.current.has('KeyS')) direction.current.sub(forward);
    if (keys.current.has('KeyA')) direction.current.sub(right);
    if (keys.current.has('KeyD')) direction.current.add(right);

    direction.current.normalize();
    isMoving.current = direction.current.length() > 0.1;

    // Apply horizontal movement
    if (isMoving.current) {
      velocity.current.x = direction.current.x * moveSpeed * effectiveDelta * 10;
      velocity.current.z = direction.current.z * moveSpeed * effectiveDelta * 10;

      // Footstep sounds
      footstepTimer.current -= delta;
      if (footstepTimer.current <= 0) {
        footstepTimer.current = 0.4 / moveSpeed;
        playSfx('footstep');
      }
    } else {
      velocity.current.x *= 0.8;
      velocity.current.z *= 0.8;
    }

    // Apply gravity
    velocity.current.y += GRAVITY * delta;
    if (camera.position.y <= PLAYER_HEIGHT) {
      velocity.current.y = 0;
      camera.position.y = PLAYER_HEIGHT;
    }

    // Move
    camera.position.x += velocity.current.x * delta;
    camera.position.z += velocity.current.z * delta;
    camera.position.y += velocity.current.y * delta;

    // Clamp to boundaries
    const bounds = boundaries.current[0];
    camera.position.x = Math.max(bounds.min.x + PLAYER_RADIUS, Math.min(bounds.max.x - PLAYER_RADIUS, camera.position.x));
    camera.position.z = Math.max(bounds.min.z + PLAYER_RADIUS, Math.min(bounds.max.z - PLAYER_RADIUS, camera.position.z));
    camera.position.y = Math.max(0.1, Math.min(bounds.max.y, camera.position.y));

    // Keep on floor
    if (camera.position.y < PLAYER_HEIGHT + 0.1) {
      camera.position.y = PLAYER_HEIGHT;
    }

    // Update interaction system
    const camPos = camera.position.clone();
    const camDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    interactionSystem.checkProximity(camPos, camDir, abilities.interactRange);
  });

  return null;
};

export function lockPointer(domElement?: HTMLElement) {
  const el = domElement || document.querySelector('canvas');
  if (el) {
    el.requestPointerLock();
  }
}

export function unlockPointer() {
  if (document.pointerLockElement) {
    document.exitPointerLock();
  }
}

export default FirstPersonController;
