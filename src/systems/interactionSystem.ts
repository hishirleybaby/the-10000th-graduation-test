import * as THREE from 'three';

export interface InteractableObject {
  id: string;
  mesh: THREE.Object3D;
  type: 'cup' | 'box' | 'zone' | 'door' | 'screen' | 'button' | 'robot' | 'terminal' | 'broken_cup';
  isPickable: boolean;
  isGrabbed: boolean;
  originalPosition: THREE.Vector3;
  highlightMesh?: THREE.Mesh;
  onInteract?: () => void;
  onLookAt?: () => void;
}

class InteractionSystem {
  private objects: Map<string, InteractableObject> = new Map();
  private grabbedObject: InteractableObject | null = null;
  private listeners: Set<() => void> = new Set();
  public highlightedObject: string | null = null;
  public nearestObject: string | null = null;

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn());
  }

  register(obj: InteractableObject): void {
    this.objects.set(obj.id, obj);
  }

  unregister(id: string): void {
    this.objects.delete(id);
  }

  getObject(id: string): InteractableObject | undefined {
    return this.objects.get(id);
  }

  getAllObjects(): InteractableObject[] {
    return Array.from(this.objects.values());
  }

  grabObject(id: string): boolean {
    const obj = this.objects.get(id);
    if (!obj || !obj.isPickable || obj.isGrabbed) return false;
    obj.isGrabbed = true;
    this.grabbedObject = obj;
    this.notify();
    return true;
  }

  releaseObject(): InteractableObject | null {
    if (!this.grabbedObject) return null;
    const obj = this.grabbedObject;
    obj.isGrabbed = false;
    this.grabbedObject = null;
    this.notify();
    return obj;
  }

  getGrabbedObject(): InteractableObject | null {
    return this.grabbedObject;
  }

  isObjectGrabbed(id: string): boolean {
    return this.objects.get(id)?.isGrabbed ?? false;
  }

  checkProximity(
    cameraPos: THREE.Vector3,
    cameraDir: THREE.Vector3,
    maxDistance: number
  ): InteractableObject | null {
    let nearest: InteractableObject | null = null;
    let nearestDist = maxDistance;

    const raycasterOrigin = cameraPos.clone();
    const raycasterDir = cameraDir.clone().normalize();

    for (const obj of this.objects.values()) {
      if (obj.isGrabbed) continue;
      const worldPos = new THREE.Vector3();
      obj.mesh.getWorldPosition(worldPos);
      const dist = raycasterOrigin.distanceTo(worldPos);

      // Check if within range and in front of camera
      const toObj = worldPos.clone().sub(raycasterOrigin).normalize();
      const dot = raycasterDir.dot(toObj);
      const angleThreshold = 0.3; // ~72 degree cone

      if (dist < nearestDist && dot > angleThreshold) {
        nearestDist = dist;
        nearest = obj;
      }
    }

    // Update highlighted
    const prev = this.highlightedObject;
    this.nearestObject = nearest?.id ?? null;

    if (nearest && distToInteractable(nearest.type) >= nearestDist) {
      this.highlightedObject = nearest.id;
    } else {
      this.highlightedObject = null;
    }

    if (prev !== this.highlightedObject) {
      this.notify();
    }

    return this.highlightedObject ? nearest : null;
  }

  reset(): void {
    if (this.grabbedObject) {
      this.grabbedObject.isGrabbed = false;
      this.grabbedObject = null;
    }
    this.highlightedObject = null;
    this.nearestObject = null;
    // Reset all objects to original positions
    for (const obj of this.objects.values()) {
      obj.isGrabbed = false;
    }
    this.notify();
  }
}

function distToInteractable(type: string): number {
  switch (type) {
    case 'cup': return 2.5;
    case 'box': return 3;
    case 'zone': return 3;
    case 'door': return 3;
    case 'screen': return 4;
    case 'button': return 2;
    case 'robot': return 4;
    case 'terminal': return 3;
    case 'broken_cup': return 2.5;
    default: return 2;
  }
}

export const interactionSystem = new InteractionSystem();
