import { create } from 'zustand';
import { SettingsState, DEFAULT_SETTINGS } from '../types/game';

interface SettingsStore extends SettingsState {
  update: (partial: Partial<SettingsState>) => void;
  reset: () => void;
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  ...DEFAULT_SETTINGS,
  update: (partial) => set((s) => ({ ...s, ...partial })),
  reset: () => set({ ...DEFAULT_SETTINGS }),
}));
