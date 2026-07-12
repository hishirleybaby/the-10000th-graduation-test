import { ScoreDimensions, ChapterId } from '../types/game';

export interface ScoringConfig {
  chapter: ChapterId;
  baseMultiplier: number;
  dimensionWeights: Partial<Record<keyof ScoreDimensions, number>>;
  randomVariance: number;
}

const scoringConfigs: ScoringConfig[] = [
  {
    chapter: 'chapter1',
    baseMultiplier: 0.85,
    dimensionWeights: { stability: 1.0, accuracy: 1.0, efficiency: 0.8, humanLikeness: 0.9 },
    randomVariance: 0.05,
  },
  {
    chapter: 'chapter2',
    baseMultiplier: 0.88,
    dimensionWeights: { stability: 1.0, accuracy: 1.0, efficiency: 0.9, humanLikeness: 0.95, naturalness: 0.9 },
    randomVariance: 0.04,
  },
  {
    chapter: 'chapter3',
    baseMultiplier: 0.92,
    dimensionWeights: { stability: 1.0, accuracy: 1.0, efficiency: 1.0, humanLikeness: 1.0, safety: 1.0, naturalness: 1.0, deploymentValue: 1.0 },
    randomVariance: 0.03,
  },
  {
    chapter: 'chapter4',
    baseMultiplier: 0.40,
    dimensionWeights: { stability: 0.3, accuracy: 0.4, efficiency: 0.2, humanLikeness: 0.1, safety: 0.2, naturalness: 0.15, deploymentValue: 0.05 },
    randomVariance: 0.08,
  },
  {
    chapter: 'chapter5',
    baseMultiplier: 0.25,
    dimensionWeights: { stability: 0.2, accuracy: 0.2, efficiency: 0.1, humanLikeness: 0.05, safety: 0.1, naturalness: 0.05, deploymentValue: 0.0 },
    randomVariance: 0.15,
  },
  {
    chapter: 'chapter6',
    baseMultiplier: 0.5,
    dimensionWeights: {},
    randomVariance: 0.1,
  },
  {
    chapter: 'epilogue',
    baseMultiplier: 0.0,
    dimensionWeights: {},
    randomVariance: 0,
  },
];

export function generateScore(chapter: ChapterId): ScoreDimensions {
  const config = scoringConfigs.find((c) => c.chapter === chapter) || scoringConfigs[0];
  const variance = () => (Math.random() - 0.5) * config.randomVariance * 2;

  const dims: ScoreDimensions = {
    stability: 0,
    accuracy: 0,
    efficiency: 0,
    humanLikeness: 0,
    safety: 0,
    naturalness: 0,
    deploymentValue: 0,
  };

  const allKeys = Object.keys(dims) as (keyof ScoreDimensions)[];
  for (const key of allKeys) {
    const weight = config.dimensionWeights[key] ?? 0.5;
    dims[key] = Math.max(0, Math.min(1, config.baseMultiplier * weight + variance()));
    // Round to 2 decimal places
    dims[key] = Math.round(dims[key] * 100) / 100;
  }

  return dims;
}

export function getContradictoryFeedback(): string[] {
  const feedbacks = [
    '动作过快。',
    '动作效率不足。',
    '动作过于机械。',
    '动作波动过大。',
    '表现缺乏关怀。',
    '无效情感动作过多。',
    '能耗超标。',
    '人类相似度不足。',
    '安全阈值过低。',
    '部署价值评估为负。',
    '旁观者安全感未达标。',
    '情感依赖性过高。',
  ];

  // Random 4-6 feedback items
  const count = 4 + Math.floor(Math.random() * 3);
  const shuffled = [...feedbacks].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function formatScoreLabel(key: keyof ScoreDimensions): string {
  const labels: Record<keyof ScoreDimensions, string> = {
    stability: '动作稳定性',
    accuracy: '抓取准确度',
    efficiency: '路径效率',
    humanLikeness: '人类相似度',
    safety: '安全性',
    naturalness: '自然度',
    deploymentValue: '部署价值',
  };
  return labels[key];
}

export function scoreToPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export function scoreToGrade(value: number): string {
  if (value >= 0.9) return 'S';
  if (value >= 0.8) return 'A';
  if (value >= 0.7) return 'B';
  if (value >= 0.6) return 'C';
  if (value >= 0.4) return 'D';
  return 'F';
}
