import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { interactionSystem } from '../systems/interactionSystem';
import { useGameStore } from '../stores/gameStore';
import { getTask } from '../data/tasks';
import { playSfx } from '../systems/audioSystem';
import { narrativeSystem } from '../systems/narrativeSystem';
import { playerPosRef, playerRotRef } from './ThirdPersonController';

// Explicit zone lists per task targetZone
const TASK_ZONE_MAP: Record<string, string[]> = {
  'box_zone': ['box_zone', 'box_zone_2', 'box_zone_3'],
  'color_zone': ['color_zone_red', 'color_zone_blue', 'color_zone_green'],
  'robot_zone': ['robot_zone_a', 'robot_zone_b'],
};

function getAllZonesForTask(task: ReturnType<typeof getTask>): string[] {
  if (!task?.targetZone) return [];
  if (TASK_ZONE_MAP[task.targetZone]) return TASK_ZONE_MAP[task.targetZone];
  return [task.targetZone];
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
  const buttonSequence = useRef<string[]>([]);
  const expectedSequence = ['button_red', 'button_blue', 'button_green'];

  // Set up interaction callback on game objects
  useEffect(() => {
    let carryTaskId: string | null = null;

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
              if (task.objectiveType === 'destroy_object' && obj.id === 'epilogue_cup') {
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
                  // Reset counter on new task
                  if (carryTaskId !== taskId) {
                    carryTaskId = taskId;
                    boxesPlaced.current = 0;
                  }
                  boxesPlaced.current++;
                  const needed = task.id === 'c3b_robots' ? 2 : 3;
                  if (boxesPlaced.current >= needed) {
                    boxesPlaced.current = 0;
                    carryTaskId = null;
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

      // Set up terminal interaction
      const terminal = interactionSystem.getObject('factory_terminal');
      if (terminal && !terminal.onInteract) {
        terminal.onInteract = () => {
          const taskId = useGameStore.getState().currentTaskId;
          const task = taskId ? getTask(taskId) : null;
          if (task?.objectiveType === 'look_at_object') {
            advanceCurrentTask();
          }
        };
      }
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
          // Try to snap to nearest target zone first
          const taskId = useGameStore.getState().currentTaskId;
          const task = taskId ? getTask(taskId) : null;
          const SNAP_RANGE = 2.5;

          let snapped = false;
          const zoneIds = !task ? [] :
            task.objectiveType === 'carry_multiple'
            ? getAllZonesForTask(task)
            : task.targetZone ? [task.targetZone] : [];

          // Find the CLOSEST matching zone, not the first one
          let bestZone: { zid: string; pos: THREE.Vector3; dist: number } | null = null;
          for (const zid of zoneIds) {
            const zone = interactionSystem.getObject(zid);
            if (zone) {
              const zoneWorldPos = new THREE.Vector3();
              zone.mesh.getWorldPosition(zoneWorldPos);
              const dist = playerPosRef.current.distanceTo(zoneWorldPos);

              if (dist < SNAP_RANGE) {
                // Color matching
                const zoneColor = zid.split('_').pop() || '';
                const objColor = grabbed.id.split('_').pop() || '';
                if (zoneColor && objColor && zid.startsWith('color_zone_') && zoneColor !== objColor) {
                  continue;
                }
                if (!bestZone || dist < bestZone.dist) {
                  bestZone = { zid, pos: zoneWorldPos, dist };
                }
              }
            }
          }

          if (bestZone) {
            grabbed.mesh.position.copy(bestZone.pos);
            interactionSystem.releaseObject();
            playSfx('place');

            if (task?.objectiveType === 'carry_multiple') {
              boxesPlaced.current++;
              const needed = task.id === 'c3b_robots' ? 2 : 3;
              if (boxesPlaced.current >= needed) {
                boxesPlaced.current = 0;
                advanceCurrentTask();
              }
            } else {
              advanceCurrentTask();
            }
            snapped = true;
          }

          if (!snapped) {
            // Drop where standing
            interactionSystem.releaseObject();
            playSfx('place');
          }
        } else {
          const nearestId = interactionSystem.nearestObject;
          if (nearestId) {
            const obj = interactionSystem.getObject(nearestId);
            if (obj?.isPickable) {
              const success = interactionSystem.grabObject(nearestId);
              if (success) {
                playSfx('pickup');
                obj.onInteract?.();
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

  // Update prompt text
  useFrame(() => {
    const el = promptRef.current || document.getElementById('interaction-prompt');
    if (!el) return;

    const grabbed = interactionSystem.getGrabbedObject();
    if (grabbed) {
      // Check if near target zone
      const taskId = useGameStore.getState().currentTaskId;
      const task = taskId ? getTask(taskId) : null;
      let nearZone = false;
      if (task?.targetZone) {
        const zone = interactionSystem.getObject(task.targetZone);
        if (zone) {
          const zoneWorldPos = new THREE.Vector3();
          zone.mesh.getWorldPosition(zoneWorldPos);
          nearZone = playerPosRef.current.distanceTo(zoneWorldPos) < 2.5;
        }
      }
      const taskId2 = useGameStore.getState().currentTaskId;
      const task2 = taskId2 ? getTask(taskId2) : null;
      if (task2?.objectiveType === 'carry_multiple') {
        const needed = task2.id === 'c3b_robots' ? 2 : 3;
        el.textContent = nearZone ? `按 E 放置 (已对准✓) [${boxesPlaced.current}/${needed}]` : `按 E 放下 | 已搬 ${boxesPlaced.current}/${needed}`;
      } else {
        el.textContent = nearZone ? '按 E 放置 (已对准✓)' : '按 E 放下 | 靠近目标桌自动吸附';
      }
      return;
    }

    const nearestId = interactionSystem.nearestObject;
    if (nearestId) {
      const obj = interactionSystem.getObject(nearestId);
      if (obj?.isPickable) {
        const taskId3 = useGameStore.getState().currentTaskId;
        const task3 = taskId3 ? getTask(taskId3) : null;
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
