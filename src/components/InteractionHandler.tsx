import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { interactionSystem } from '../systems/interactionSystem';
import { useGameStore } from '../stores/gameStore';
import { getTask } from '../data/tasks';
import { playSfx } from '../systems/audioSystem';
import { narrativeSystem } from '../systems/narrativeSystem';
import { playerPosRef, playerRotRef } from './ThirdPersonController';

// Reset all scene objects — exposed globally for pause menu
export function resetSceneObjects() {
  const grabbed = interactionSystem.getGrabbedObject();
  if (grabbed) {
    grabbed.isGrabbed = false;
  }
  interactionSystem.getAllObjects().forEach(obj => {
    obj.isGrabbed = false;
    if (obj.originalPosition) {
      obj.mesh.position.copy(obj.originalPosition);
    }
  });
  // Reset counters
  const resetFn = (window as unknown as Record<string, unknown>).__resetCarryCounter as (() => void) | undefined;
  if (resetFn) resetFn();
}

// Distance-based snap: find the nearest matching zone within SNAP_RANGE
const SNAP_RANGE = 15; // Very generous range for placement

// Track which zones have boxes already placed on them (for carry_multiple stacking fix)
const occupiedZones = new Set<string>();

function findSnapTarget(taskId: string | null, task: ReturnType<typeof getTask>, grabbedId: string): THREE.Vector3 | null {
  if (!task?.targetZone) return null;

  const tz = task.targetZone;
  const allObjects = interactionSystem.getAllObjects();
  const allZones = allObjects.filter(o => o.type === 'zone');
  const playerPos = playerPosRef.current;

  // Priority 1: match by zone ID
  let candidates;
  if (task.objectiveType === 'carry_multiple') {
    const base = tz.replace(/[_\d]+$/, '').replace(/_[abc]$/, '');
    candidates = allZones.filter(o => o.id.startsWith(base) && !occupiedZones.has(o.id));
    // If all zones occupied, allow reuse with offset
    if (candidates.length === 0) {
      candidates = allZones.filter(o => o.id.startsWith(base));
    }
  } else {
    candidates = allZones.filter(o => o.id === tz || o.id.startsWith(tz));
  }

  // Priority 2: fallback — look up by exact ID in full object registry
  if (candidates.length === 0) {
    const zone = interactionSystem.getObject(tz);
    if (zone && zone.type === 'zone') candidates = [zone];
  }

  // Priority 3: for place_in_zone, try ALL zones as candidates
  if (candidates.length === 0 && task.objectiveType === 'place_in_zone') {
    candidates = allZones;
  }

  if (candidates.length === 0) return null;

  // Find closest zone within range
  let best: { pos: THREE.Vector3; dist: number; id: string } | null = null;

  for (const zone of candidates) {
    const wp = new THREE.Vector3();
    zone.mesh.getWorldPosition(wp);

    // For color matching, check if grabbed object color matches zone color
    if (taskId === 'c3b_start') {
      const zoneColor = zone.id.split('_').pop() || '';
      const objColor = grabbedId.split('_').pop() || '';
      const colorOrder = ['red', 'blue', 'green'];
      const zIdx = colorOrder.indexOf(zoneColor);
      const oIdx = colorOrder.indexOf(objColor);
      if (zIdx >= 0 && oIdx >= 0 && zIdx !== oIdx) continue;
    }

    const dist = playerPos.distanceTo(wp);
    if (dist < SNAP_RANGE && (!best || dist < best.dist)) {
      best = { pos: wp.clone(), dist, id: zone.id };
    }
  }

  if (!best) return null;

  // Mark zone as occupied for carry_multiple to avoid stacking
  if (task.objectiveType === 'carry_multiple') {
    occupiedZones.add(best.id);
  }

  // Add slight offset if zone was already occupied (reuse case)
  if (occupiedZones.has(best.id)) {
    const offset = (occupiedZones.size - 1) * 0.6;
    best.pos.y += offset;
  }

  return best.pos;
}

// Access the task advancement function from the window global
function advanceCurrentTask() {
  const fn = (window as unknown as Record<string, unknown>).__advanceTask as
    ((taskId: string) => void) | undefined;
  if (fn) {
    const taskId = useGameStore.getState().currentTaskId;
    if (taskId) fn(taskId);
  }
}

export default function InteractionHandler() {
  const isPaused = useGameStore((s) => s.currentTaskId === null);
  const currentTaskId = useGameStore((s) => s.currentTaskId);
  const promptRef = useRef<HTMLSpanElement | null>(null);
  const boxesPlaced = useRef(0);
  const lastCarryTaskId = useRef('');
  const buttonSequence = useRef<string[]>([]);
  const expectedSequence = ['button_red', 'button_blue', 'button_green'];

  // Expose for external reset
  (window as unknown as Record<string, unknown>).__resetCarryCounter = () => {
    boxesPlaced.current = 0;
    lastCarryTaskId.current = '';
    buttonSequence.current = [];
    occupiedZones.clear();
  };

  // Set up interaction callback on game objects
  useEffect(() => {
    // These will be set when objects register themselves
    const checkInterval = setInterval(() => {
      // Set up cup callbacks
      ['training_cup', 'epilogue_cup', 'cup_red', 'cup_blue', 'cup_green'].forEach((objId) => {
        const obj = interactionSystem.getObject(objId);
        if (obj && !obj.onInteract) {
          obj.onInteract = () => {
            const taskId = useGameStore.getState().currentTaskId;
            const task = taskId ? getTask(taskId) : null;
            if (!task) return;
            const grabbed = interactionSystem.getGrabbedObject();

            if (grabbed) {
              // Only advance on grab for pickup-type tasks, not placement tasks
              const pickupTypes = ['pick_up', 'look_at_object', 'timed_task'];
              if (pickupTypes.includes(task.objectiveType) && task.targetObject === obj.id) {
                advanceCurrentTask();
              }
            } else {
              // Handle look_at_object without grabbing: just observe and advance
              if (task.objectiveType === 'look_at_object' && task.targetObject === obj.id) {
                advanceCurrentTask();
              } else if (task.objectiveType === 'destroy_object' && obj.id === 'epilogue_cup') {
                playSfx('glass_break');
                advanceCurrentTask();
              }
            }
          };
        }
      });

      // Set up box callbacks
      ['box_1', 'box_2', 'box_3'].forEach((objId) => {
        const obj = interactionSystem.getObject(objId);
        if (obj && !obj.onInteract) {
          obj.onInteract = () => {
            const taskId = useGameStore.getState().currentTaskId;
            const task = taskId ? getTask(taskId) : null;
            if (!task) return;
            // Box pickup just grabs, no task advance
            // Task advance happens when placed in zone
          };
        }
      });

      // Set up zone interactions
      ['cup_zone', 'small_zone', 'box_zone', 'box_zone_2', 'box_zone_3',
       'start_line', 'maintenance_door',
       'color_zone_red', 'color_zone_blue', 'color_zone_green',
       'button_red', 'button_blue', 'button_green',
       'robot_zone_a', 'robot_zone_b'].forEach((zoneId) => {
        const zone = interactionSystem.getObject(zoneId);
        if (zone && !zone.onInteract) {
          zone.onInteract = () => {
            const taskId = useGameStore.getState().currentTaskId;
            const task = taskId ? getTask(taskId) : null;
            if (!task) return;

            const isPlaceTask = task.objectiveType === 'place_in_zone' || task.objectiveType === 'carry_multiple';
            const isZoneMatch = task.targetZone === zoneId ||
              (task.objectiveType === 'carry_multiple' && zoneId.startsWith(task.targetZone?.replace(/[_\d]+$/, '') || ''));

            // Handle button sequence
            if (zoneId.startsWith('button_') && task.objectiveType === 'trigger_event') {
              buttonSequence.current.push(zoneId);
              playSfx('ui_confirm');
              const correct = buttonSequence.current.every(
                (id, i) => id === expectedSequence[i]
              );
              if (!correct) {
                buttonSequence.current = [];
                narrativeSystem.showBroadcast('顺序错误。请重试：红 → 蓝 → 绿', 2000);
              } else if (buttonSequence.current.length === 3) {
                buttonSequence.current = [];
                advanceCurrentTask();
              }
              return;
            }

            if (isPlaceTask && isZoneMatch) {
              const grabbed = interactionSystem.getGrabbedObject();
              if (grabbed) {
                interactionSystem.releaseObject();
                playSfx('place');

                if (task?.objectiveType === 'carry_multiple') {
                  if (lastCarryTaskId.current !== task.id) {
                    lastCarryTaskId.current = task.id;
                    boxesPlaced.current = 0;
                  }
                  boxesPlaced.current++;
                  const needed = task.id === 'c3b_robots' ? 2 : 3;
                  if (boxesPlaced.current >= needed) {
                    boxesPlaced.current = 0;
                    lastCarryTaskId.current = '';
                    advanceCurrentTask();
                  }
                } else {
                  advanceCurrentTask();
                }
              }
            } else if (task.objectiveType === 'move_to_zone' && task.targetZone === zoneId) {
              advanceCurrentTask();
            }
          };
        }
      });

      // Set up terminal / screen interaction
      ['factory_terminal'].forEach((screenId) => {
        const screen = interactionSystem.getObject(screenId);
        if (screen && !screen.onInteract) {
          screen.onInteract = () => {
            const taskId = useGameStore.getState().currentTaskId;
            const task = taskId ? getTask(taskId) : null;
            if (task?.objectiveType === 'look_at_object' || task?.objectiveType === 'trigger_event') {
              advanceCurrentTask();
            }
          };
        }
      });
    }, 500);

    return () => clearInterval(checkInterval);
  }, []);

  // Keyboard handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;

      if (e.code === 'KeyE') {
        const grabbed = interactionSystem.getGrabbedObject();
        if (grabbed) {
          const taskId = useGameStore.getState().currentTaskId;
          const task = taskId ? getTask(taskId) : null;

          // Always allow placing grabbed objects, regardless of current task
          const isPlaceType = task && (task.objectiveType === 'carry_multiple' || task.objectiveType === 'place_in_zone');
          const snapPos = isPlaceType ? findSnapTarget(taskId, task, grabbed.id) : null;

          let placed = false;
          if (snapPos) {
            grabbed.mesh.position.copy(snapPos);
            placed = true;
          } else if (grabbed.type === 'cup') {
            // Any cup: snap to the matching target zone for this task
            if (isPlaceType && task.targetZone) {
              const allZones = interactionSystem.getAllObjects().filter(o => o.type === 'zone');
              // For carry_multiple color matching: find zone matching cup color
              let zone;
              if (task.objectiveType === 'carry_multiple') {
                const cupColor = grabbed.id.split('_').pop() || '';
                zone = allZones.find(z => z.id.includes(cupColor));
              }
              if (!zone && task.targetZone) {
                const tz = task.targetZone;
                zone = allZones.find(z => z.id === tz || z.id.startsWith(tz));
              }
              if (zone) {
                const wp = new THREE.Vector3();
                zone.mesh.getWorldPosition(wp);
                grabbed.mesh.position.copy(wp);
              } else {
                grabbed.mesh.position.set(2, 0.79, -1);
              }
            } else {
              grabbed.mesh.position.set(2, 0.79, -1);
            }
            placed = true;
          } else if (grabbed.type === 'box') {
            // Box: if snap failed, find an unoccupied zone
            if (isPlaceType && task.targetZone) {
              const allZones = interactionSystem.getAllObjects().filter(o => o.type === 'zone');
              const base = (task.targetZone || '').replace(/[_\d]+$/, '');
              const free = allZones.find(z => z.id.startsWith(base) && !occupiedZones.has(z.id));
              if (free) {
                const wp = new THREE.Vector3();
                free.mesh.getWorldPosition(wp);
                grabbed.mesh.position.copy(wp);
                occupiedZones.add(free.id);
              } else {
                const pp = playerPosRef.current;
                grabbed.mesh.position.set(pp.x + 1, 0.4, pp.z);
              }
            } else {
              const pp = playerPosRef.current;
              grabbed.mesh.position.set(pp.x + 1, 0.4, pp.z);
            }
            placed = true;
          } else {
            // Other objects: drop at player position
            const pp = playerPosRef.current;
            grabbed.mesh.position.set(pp.x, 0.5, pp.z);
            placed = true;
          }

          // Compensate for cup's internal cylinder offset (cylinder is +0.15 inside group)
          if (grabbed.type === 'cup' && placed) {
            grabbed.mesh.position.y -= 0.08;
          }

          if (placed) {
            interactionSystem.releaseObject();
            playSfx('place');

            if (isPlaceType && task.objectiveType === 'carry_multiple') {
              if (taskId && lastCarryTaskId.current !== taskId) {
                lastCarryTaskId.current = taskId;
                boxesPlaced.current = 0;
                occupiedZones.clear();
              }
              boxesPlaced.current++;
              const needed = taskId === 'c3b_robots' ? 2 : 3;
              if (boxesPlaced.current >= needed) {
                boxesPlaced.current = 0;
                lastCarryTaskId.current = '';
                advanceCurrentTask();
              }
            } else if (isPlaceType) {
              advanceCurrentTask();
            }
            // If NOT a place-type task, just drop the object (don't advance task)
          }
        } else {
          const nearestId = interactionSystem.nearestObject;
          if (nearestId) {
            const obj = interactionSystem.getObject(nearestId);
            if (obj?.isPickable) {
              // For look_at_object tasks, don't grab — just observe and advance
              const taskId = useGameStore.getState().currentTaskId;
              const task = taskId ? getTask(taskId) : null;
              if (task?.objectiveType === 'look_at_object' && task.targetObject === nearestId) {
                obj.onInteract?.();
              } else {
                const success = interactionSystem.grabObject(nearestId);
                if (success) {
                  playSfx('pickup');
                  obj.onInteract?.();
                  // Auto-advance for pick_up tasks (bypass onInteract race condition)
                  if (task?.objectiveType === 'pick_up' && task.targetObject === nearestId) {
                    advanceCurrentTask();
                  }
                }
              }
            } else if (obj) {
              obj.onInteract?.();
            }
          }
        }
      }

      if (e.code === 'KeyR') {
        const grabbed = interactionSystem.getGrabbedObject();
        if (grabbed) {
          const obj = interactionSystem.releaseObject();
          if (obj) {
            obj.mesh.position.copy(obj.originalPosition);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPaused]);

  // Auto-complete look_at_object tasks when player looks at target
  const lookTimerRef = useRef(0);
  useFrame((_, delta) => {
    const taskId = useGameStore.getState().currentTaskId;
    const task = taskId ? getTask(taskId) : null;
    if (!task || task.objectiveType !== 'look_at_object') {
      lookTimerRef.current = 0;
      return;
    }

    const highlightedId = interactionSystem.highlightedObject;
    if (highlightedId === task.targetObject) {
      lookTimerRef.current += delta;
      if (lookTimerRef.current >= 1.0) {
        lookTimerRef.current = 0;
        advanceCurrentTask();
      }
    } else {
      lookTimerRef.current = Math.max(0, lookTimerRef.current - delta * 2);
    }
  });

  // Update prompt text
  useFrame(() => {
    const el = promptRef.current || document.getElementById('interaction-prompt');
    if (!el) return;

    const grabbed = interactionSystem.getGrabbedObject();
    if (grabbed) {
      const taskId = useGameStore.getState().currentTaskId;
      const task = taskId ? getTask(taskId) : null;
      const nearZone = task ? findSnapTarget(taskId, task, grabbed.id) !== null : false;

      if (task?.objectiveType === 'carry_multiple') {
        const needed = taskId === 'c3b_robots' ? 2 : 3;
        el.textContent = nearZone ? `按 E 放置 (已就位✓) [${boxesPlaced.current}/${needed}]` : `靠近目标区 [${boxesPlaced.current}/${needed}]`;
      } else if (task?.objectiveType === 'place_in_zone') {
        el.textContent = nearZone ? '按 E 放置 (已就位✓)' : '靠近右边桌';
      } else {
        el.textContent = '按 E 放下';
      }
      return;
    }

    const nearestId = interactionSystem.nearestObject;
    if (nearestId) {
      const obj = interactionSystem.getObject(nearestId);
      const taskId3 = useGameStore.getState().currentTaskId;
      const task3 = taskId3 ? getTask(taskId3) : null;

      // Show gaze progress for look_at_object tasks
      if (task3?.objectiveType === 'look_at_object' && nearestId === task3.targetObject) {
        const progress = Math.min(1, lookTimerRef.current / 1.0);
        const bar = '█'.repeat(Math.floor(progress * 10)) + '░'.repeat(10 - Math.floor(progress * 10));
        el.textContent = `注视目标 ${bar}`;
        return;
      }

      if (obj?.isPickable) {
        if (task3?.objectiveType === 'carry_multiple') {
          const needed = task3.id === 'c3b_robots' ? 2 : 3;
          el.textContent = `按 E 拿起 [${boxesPlaced.current}/${needed}]`;
        } else {
          el.textContent = '按 E 拿起';
        }
      } else {
        el.textContent = '按 E 交互';
      }
      return;
    }
    el.textContent = '';
  });

  // Move grabbed object with player
  useFrame(() => {
    const grabbed = interactionSystem.getGrabbedObject();
    if (grabbed) {
      const playerPos = playerPosRef.current;
      const playerRot = playerRotRef.current;
      const forward = new THREE.Vector3(Math.sin(playerRot), 0, Math.cos(playerRot));
      const targetPos = playerPos.clone()
        .add(forward.multiplyScalar(0.55))
        .add(new THREE.Vector3(0, 0.85, 0));
      grabbed.mesh.position.lerp(targetPos, 0.3);
    }
  });

  return null;
}
