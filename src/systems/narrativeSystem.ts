import { getDialogueByTrigger } from '../data/dialogue';

export interface NarrativeEvent {
  type: 'dialogue' | 'broadcast' | 'score_panel' | 'rank_change' | 'ability_change' | 'blackout' | 'glitch' | 'celebration';
  text?: string;
  duration?: number;
  data?: unknown;
}

class NarrativeSystem {
  private listeners: Set<(event: NarrativeEvent) => void> = new Set();
  private dialogueQueue: { text: string; duration: number }[] = [];
  private isShowingDialogue = false;

  subscribe(fn: (event: NarrativeEvent) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(event: NarrativeEvent): void {
    this.listeners.forEach((fn) => fn(event));
  }

  triggerDialogue(triggerId: string): void {
    const lines = getDialogueByTrigger(triggerId);
    if (lines.length === 0) return;

    // Queue sequentially
    let delay = 0;
    for (const line of lines) {
      delay += line.duration + 500;
      setTimeout(() => {
        this.emit({
          type: 'broadcast',
          text: line.text,
          duration: line.duration,
        });
      }, delay - line.duration);
    }
  }

  showBroadcast(text: string, duration = 4000): void {
    this.emit({ type: 'broadcast', text, duration });
  }

  showScorePanel(scores: unknown): void {
    this.emit({ type: 'score_panel', data: scores });
  }

  triggerGlitch(): void {
    this.emit({ type: 'glitch' });
  }

  triggerCelebration(text?: string): void {
    this.emit({ type: 'celebration', data: { text } });
  }

  triggerBlackout(): void {
    this.emit({ type: 'blackout' });
  }

  clear(): void {
    this.dialogueQueue = [];
    this.isShowingDialogue = false;
  }
}

export const narrativeSystem = new NarrativeSystem();
