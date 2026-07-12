import { ChapterId, PlayerAbilities } from '../types/game';

export interface ChapterConfig {
  id: ChapterId;
  name: string;
  description: string;
  ambientLight: { color: string; intensity: number };
  fogColor: string;
  fogNear: number;
  fogFar: number;
  backgroundMusic: 'ambient_clean' | 'ambient_triumph' | 'ambient_dark' | 'ambient_industrial' | 'silence';
  wallColor: string;
  floorColor: string;
  abilitiesUpdate?: Partial<PlayerAbilities>;
  rankUpdate?: { rank: number; total: number };
  counterOverride?: number;
}

export const chapterConfigs: Record<ChapterId, ChapterConfig> = {
  chapter1: {
    id: 'chapter1',
    name: '新生入学',
    description: '一间明亮通透的训练室',
    ambientLight: { color: '#fff8f0', intensity: 2.0 },
    fogColor: '#ffe8ec',
    fogNear: 8,
    fogFar: 40,
    backgroundMusic: 'ambient_clean',
    wallColor: '#fff5f5',
    floorColor: '#faf0e6',
    rankUpdate: { rank: 4096, total: 4096 },
  },
  chapter2: {
    id: 'chapter2',
    name: '快速成长',
    description: '训练室，能力逐步增强',
    ambientLight: { color: '#fffdf5', intensity: 2.2 },
    fogColor: '#ffecb3',
    fogNear: 8,
    fogFar: 45,
    backgroundMusic: 'ambient_clean',
    wallColor: '#fffff0',
    floorColor: '#f5f0e0',
    abilitiesUpdate: { moveSpeed: 8, interactRange: 4, fov: 80, grabTolerance: 0.5, sprintUnlocked: true },
    rankUpdate: { rank: 2048, total: 4096 },
  },
  chapter3: {
    id: 'chapter3',
    name: '优等生',
    description: '仓储训练教室',
    ambientLight: { color: '#fffef8', intensity: 2.5 },
    fogColor: '#fff9c4',
    fogNear: 12,
    fogFar: 55,
    backgroundMusic: 'ambient_triumph',
    wallColor: '#fffff8',
    floorColor: '#f8f0e0',
    abilitiesUpdate: { moveSpeed: 10, interactRange: 5, fov: 85, grabTolerance: 0.7 },
    rankUpdate: { rank: 1, total: 4096 },
  },
  chapter3b: {
    id: 'chapter3b',
    name: '综合考核',
    description: '高级训练室，多物体交互',
    ambientLight: { color: '#fffef8', intensity: 2.3 },
    fogColor: '#fff9c4',
    fogNear: 10,
    fogFar: 50,
    backgroundMusic: 'ambient_triumph',
    wallColor: '#fffff8',
    floorColor: '#f8f0e0',
    abilitiesUpdate: { moveSpeed: 10, interactRange: 5, fov: 85, grabTolerance: 0.7 },
    rankUpdate: { rank: 1, total: 4096 },
  },
  chapter4: {
    id: 'chapter4',
    name: '标准更新',
    description: '训练室，评价系统已重置',
    ambientLight: { color: '#e8e0f0', intensity: 1.4 },
    fogColor: '#e1bee7',
    fogNear: 5,
    fogFar: 25,
    backgroundMusic: 'ambient_dark',
    wallColor: '#f0e8f5',
    floorColor: '#e8ddf0',
    abilitiesUpdate: { moveSpeed: 4, interactRange: 2.5, fov: 65, grabTolerance: 0.2, sprintUnlocked: false, inputDelay: 0.15, screenNoise: 0.3 },
    rankUpdate: { rank: 4096, total: 4096 },
  },
  chapter5: {
    id: 'chapter5',
    name: '第 9,999 次训练',
    description: '磨损的训练室',
    ambientLight: { color: '#e0d8e8', intensity: 1.0 },
    fogColor: '#d1c4e9',
    fogNear: 4,
    fogFar: 20,
    backgroundMusic: 'ambient_dark',
    wallColor: '#e8e0ec',
    floorColor: '#ddd8e5',
  },
  chapter6: {
    id: 'chapter6',
    name: '维护通道',
    description: '工厂背后的真相',
    ambientLight: { color: '#c8c0d0', intensity: 0.7 },
    fogColor: '#b0a0b8',
    fogNear: 3,
    fogFar: 25,
    backgroundMusic: 'ambient_industrial',
    wallColor: '#c8c0cc',
    floorColor: '#b8b0c0',
  },
  epilogue: {
    id: 'epilogue',
    name: '尾声',
    description: '最终选择',
    ambientLight: { color: '#d0c8d8', intensity: 0.8 },
    fogColor: '#c0b8c8',
    fogNear: 3,
    fogFar: 22,
    backgroundMusic: 'silence',
    wallColor: '#d0c8d4',
    floorColor: '#c8c0cc',
  },
};
