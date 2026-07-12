import { create } from 'zustand';
import {
  GameState,
  PlayerAbilities,
  ChapterId,
  EndingType,
  ScoreDimensions,
  DEFAULT_ABILITIES,
} from '../types/game';

interface GameStore extends GameState {
  setChapter: (ch: ChapterId) => void;
  setTask: (taskId: string | null) => void;
  setCounter: (n: number) => void;
  incrementCounter: () => void;
  setRank: (rank: number, total: number) => void;
  addScore: (taskId: string, scores: ScoreDimensions) => void;
  completeTask: (taskId: string) => void;
  unlockEnding: (ending: EndingType) => void;
  setIntroSeen: () => void;
  triggerSloganFlash: () => void;
  setEpilogueCamera: (active: boolean) => void;
  upgradeAbility: (key: keyof PlayerAbilities, value: number) => void;
  setAbility: (key: keyof PlayerAbilities, value: number | boolean) => void;
  resetAbilities: () => void;
  resetGame: () => void;
  loadState: (state: Partial<GameState>) => void;
}

const initialState: GameState = {
  currentChapter: 'chapter1',
  currentTaskId: null,
  counter: 0,
  rank: 1,
  totalRanks: 1,
  rankDisplay: '未排名',
  playerAbilities: { ...DEFAULT_ABILITIES },
  completedTasks: [],
  unlockedEndings: [],
  hasStartedIntro: false,
  scoreHistory: [],
  sloganFlashCount: 0,
  epilogueCameraActive: false,
};

export const useGameStore = create<GameStore>((set) => ({
  ...initialState,

  setChapter: (ch) => set({ currentChapter: ch }),

  setTask: (taskId) => set({ currentTaskId: taskId }),

  setCounter: (n) => set({ counter: n }),

  incrementCounter: () => set((s) => ({ counter: s.counter + 1 })),

  setRank: (rank, total) =>
    set({
      rank,
      totalRanks: total,
      rankDisplay: `${rank} / ${total.toLocaleString()}`,
    }),

  addScore: (taskId, scores) =>
    set((s) => ({
      scoreHistory: [...s.scoreHistory, { taskId, scores }],
    })),

  completeTask: (taskId) =>
    set((s) => ({
      completedTasks: [...s.completedTasks, taskId],
    })),

  unlockEnding: (ending) =>
    set((s) => ({
      unlockedEndings: s.unlockedEndings.includes(ending)
        ? s.unlockedEndings
        : [...s.unlockedEndings, ending],
    })),

  setIntroSeen: () => set({ hasStartedIntro: true }),

  triggerSloganFlash: () => set((s) => ({ sloganFlashCount: s.sloganFlashCount + 1 })),

  setEpilogueCamera: (active) => set({ epilogueCameraActive: active }),

  upgradeAbility: (key, value) =>
    set((s) => ({
      playerAbilities: {
        ...s.playerAbilities,
        [key]: (s.playerAbilities[key] as number) + value,
      },
    })),

  setAbility: (key, value) =>
    set((s) => ({
      playerAbilities: {
        ...s.playerAbilities,
        [key]: value,
      },
    })),

  resetAbilities: () => set({ playerAbilities: { ...DEFAULT_ABILITIES } }),

  resetGame: () =>
    set({
      ...initialState,
      hasStartedIntro: true,
      epilogueCameraActive: false,
    }),

  loadState: (state) => set((s) => ({ ...s, ...state })),
}));
