import { TaskDef, ChapterId } from '../types/game';
import { getTask, tasks } from '../data/tasks';

export interface TaskProgress {
  taskId: string;
  status: 'active' | 'completed' | 'failed';
  objectiveProgress: number; // 0 to 1
  timeRemaining?: number;
  startedAt: number;
}

class TaskSystem {
  private activeTask: TaskProgress | null = null;
  private listeners: Set<() => void> = new Set();

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn());
  }

  startTask(taskId: string): TaskDef | null {
    const task = getTask(taskId);
    if (!task) return null;
    this.activeTask = {
      taskId,
      status: 'active',
      objectiveProgress: 0,
      timeRemaining: task.timeLimit,
      startedAt: Date.now(),
    };
    this.notify();
    return task;
  }

  getActiveTask(): TaskProgress | null {
    return this.activeTask;
  }

  completeTask(): void {
    if (this.activeTask) {
      this.activeTask.status = 'completed';
      this.activeTask.objectiveProgress = 1;
      this.notify();
    }
  }

  failTask(): void {
    if (this.activeTask) {
      this.activeTask.status = 'failed';
      this.notify();
    }
  }

  updateProgress(progress: number): void {
    if (this.activeTask) {
      this.activeTask.objectiveProgress = Math.min(1, Math.max(0, progress));
      this.notify();
    }
  }

  updateTimer(remaining: number): void {
    if (this.activeTask) {
      this.activeTask.timeRemaining = remaining;
      if (remaining <= 0) {
        this.failTask();
      }
      this.notify();
    }
  }

  resetTask(): void {
    this.activeTask = null;
    this.notify();
  }

  getNextTask(currentTaskId: string): TaskDef | undefined {
    const current = getTask(currentTaskId);
    if (!current || !current.nextTaskId) return undefined;
    return getTask(current.nextTaskId);
  }

  getTasksForChapter(chapter: ChapterId): TaskDef[] {
    return tasks.filter((t) => t.chapter === chapter);
  }
}

export const taskSystem = new TaskSystem();
