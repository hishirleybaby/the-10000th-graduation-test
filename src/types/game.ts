// === Core Game Types ===

export type ChapterId = 'chapter1' | 'chapter2' | 'chapter3' | 'chapter3b' | 'chapter4' | 'chapter5' | 'chapter6' | 'epilogue';
export type EndingType = 'A' | 'B' | 'C' | null;

export type TaskObjectiveType =
  | 'move_to_zone'
  | 'look_at_object'
  | 'pick_up'
  | 'place_in_zone'
  | 'carry_multiple'
  | 'timed_task'
  | 'text_choice'
  | 'trigger_event'
  | 'destroy_object';

export interface TaskDef {
  id: string;
  title: string;
  description: string;
  chapter: ChapterId;
  objectiveType: TaskObjectiveType;
  targetObject?: string;
  targetZone?: string;
  timeLimit?: number;
  scoreModifiers?: Partial<ScoreDimensions>;
  completionMessage: string;
  counterValue: number;
  nextTaskId: string | null;
  broadcastText?: string;
  requiredPhase?: string;
}

export interface ScoreDimensions {
  stability: number;
  accuracy: number;
  efficiency: number;
  humanLikeness: number;
  safety: number;
  naturalness: number;
  deploymentValue: number;
}

export interface ScoreDisplay {
  label: string;
  key: keyof ScoreDimensions;
  value: number;
}

export interface PlayerAbilities {
  moveSpeed: number;
  interactRange: number;
  fov: number;
  grabTolerance: number;
  sprintUnlocked: boolean;
  inputDelay: number;
  screenNoise: number;
}

export interface GameState {
  currentChapter: ChapterId;
  currentTaskId: string | null;
  counter: number;
  rank: number;
  totalRanks: number;
  rankDisplay: string;
  playerAbilities: PlayerAbilities;
  completedTasks: string[];
  unlockedEndings: EndingType[];
  hasStartedIntro: boolean;
  scoreHistory: { taskId: string; scores: ScoreDimensions }[];
  sloganFlashCount: number;
  epilogueCameraActive: boolean;
}

export interface SettingsState {
  masterVolume: number;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  subtitleEnabled: boolean;
  fontSize: 'small' | 'medium' | 'large';
  mouseSensitivity: number;
  screenShakeEnabled: boolean;
  glitchEffectsEnabled: boolean;
  highContrast: boolean;
}

export interface DialogueLine {
  id: string;
  text: string;
  duration: number;
  chapter: ChapterId;
  trigger: string;
}

export interface InteractionTarget {
  id: string;
  type: 'cup' | 'box' | 'zone' | 'door' | 'screen' | 'button' | 'robot' | 'terminal' | 'broken_cup';
  position: [number, number, number];
  isInteractable: boolean;
  isPickable: boolean;
}

export const DEFAULT_ABILITIES: PlayerAbilities = {
  moveSpeed: 5,
  interactRange: 3,
  fov: 75,
  grabTolerance: 0.3,
  sprintUnlocked: false,
  inputDelay: 0,
  screenNoise: 0,
};

export const DEFAULT_SETTINGS: SettingsState = {
  masterVolume: 0.7,
  voiceEnabled: true,
  sfxEnabled: true,
  subtitleEnabled: true,
  fontSize: 'medium',
  mouseSensitivity: 1,
  screenShakeEnabled: true,
  glitchEffectsEnabled: true,
  highContrast: false,
};

export const CHAPTER_NAMES: Record<ChapterId, string> = {
  chapter1: '第一章：新生入学',
  chapter2: '第二章：快速成长',
  chapter3: '第三章：优等生',
  chapter3b: '第三章·续：综合考核',
  chapter4: '第四章：标准更新',
  chapter5: '第五章：第 9,999 次训练',
  chapter6: '第六章：维护通道',
  epilogue: '尾声',
};
