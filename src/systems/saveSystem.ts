import { GameState } from '../types/game';

const SAVE_KEY = 'graduation_test_save';

interface SaveData {
  gameState: Partial<GameState>;
  settings: Record<string, unknown>;
  timestamp: number;
}

export function saveGame(gameState: Partial<GameState>, settings?: Record<string, unknown>): void {
  const data: SaveData = {
    gameState,
    settings: settings || {},
    timestamp: Date.now(),
  };
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('Failed to save game:', e);
  }
}

export function loadGame(): SaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as SaveData;
    return data;
  } catch (e) {
    console.warn('Failed to load game:', e);
    return null;
  }
}

export function deleteSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (e) {
    console.warn('Failed to delete save:', e);
  }
}

export function hasSave(): boolean {
  try {
    return localStorage.getItem(SAVE_KEY) !== null;
  } catch {
    return false;
  }
}
