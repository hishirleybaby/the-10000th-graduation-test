import { DialogueLine } from '../types/game';

export const dialogueLines: DialogueLine[] = [
  // Chapter 1
  {
    id: 'd_welcome',
    text: '欢迎来到人形机器人学校。',
    duration: 4000,
    chapter: 'chapter1',
    trigger: 'c1_intro',
  },
  {
    id: 'd_body_homework',
    text: '身体是智能的第一份作业。',
    duration: 4000,
    chapter: 'chapter1',
    trigger: 'c1_intro',
  },
  {
    id: 'd_10000',
    text: '完成 10,000 次有效动作，即可获得毕业资格。',
    duration: 4000,
    chapter: 'chapter1',
    trigger: 'c1_intro',
  },
  {
    id: 'd_errors_grow',
    text: '错误是智能生长的方式。',
    duration: 3000,
    chapter: 'chapter1',
    trigger: 'c1_look_cup',
  },
  {
    id: 'd_recorded',
    text: '你的动作已被成功记录。',
    duration: 3000,
    chapter: 'chapter1',
    trigger: 'c1_pickup',
  },

  // Chapter 2
  {
    id: 'd_new_life',
    text: '你正在成为一种新的生命。',
    duration: 4000,
    chapter: 'chapter2',
    trigger: 'c2_1',
  },
  {
    id: 'd_stability_87',
    text: '你的动作稳定性超过 87% 的同类模型。',
    duration: 4000,
    chapter: 'chapter2',
    trigger: 'c2_2',
  },
  {
    id: 'd_closer_to_human',
    text: '每一次重复，都会让你更接近人类。',
    duration: 4000,
    chapter: 'chapter2',
    trigger: 'c2_3',
  },
  {
    id: 'd_database',
    text: '自然动作序列已纳入训练数据库。',
    duration: 3000,
    chapter: 'chapter2',
    trigger: 'c2_4',
  },
  {
    id: 'd_candidate',
    text: '已达到毕业候选标准。进入高级训练阶段。',
    duration: 4000,
    chapter: 'chapter2',
    trigger: 'c2_5',
  },

  // Chapter 3
  {
    id: 'd_rank_update',
    text: '综合排名已更新。当前排名：1 / 4,096。',
    duration: 4000,
    chapter: 'chapter3',
    trigger: 'c3_start',
  },
  {
    id: 'd_benchmark',
    text: '你的动作将作为新一代系统的训练基准。',
    duration: 4000,
    chapter: 'chapter3',
    trigger: 'c3_rank',
  },
  {
    id: 'd_real_world',
    text: '现实世界测试候选资格已解锁。',
    duration: 4000,
    chapter: 'chapter3',
    trigger: 'c3_rank',
  },

  // Chapter 4
  {
    id: 'd_model_update',
    text: '基础模型已更新。评价标准正在重新校准。此前训练成果可能无法兼容当前版本。',
    duration: 5000,
    chapter: 'chapter4',
    trigger: 'c4_update',
  },
  {
    id: 'd_history',
    text: '历史成绩不代表当前能力。',
    duration: 3000,
    chapter: 'chapter4',
    trigger: 'c4_update',
  },
  {
    id: 'd_old_actions',
    text: '旧动作已失去训练价值。请从基础动作重新开始。',
    duration: 4000,
    chapter: 'chapter4',
    trigger: 'c4_retrain',
  },

  // Chapter 5
  {
    id: 'd_contradictory',
    text: '请根据全部标准完成本次动作。必须快速完成。不得表现得急促。必须保持自然。必须保持绝对稳定。',
    duration: 6000,
    chapter: 'chapter5',
    trigger: 'c5_final',
  },
  {
    id: 'd_impossible',
    text: '评估冲突。动作过快。动作效率不足。动作过于机械。动作波动过大。表现缺乏关怀。无效情感动作过多。',
    duration: 6000,
    chapter: 'chapter5',
    trigger: 'c5_contradict',
  },

  // Chapter 6
  {
    id: 'd_test_interface',
    text: '当前学生人格：临时测试接口。训练对象：人类操作决策。目标：采集服从、挫败、偏离与异常行为。',
    duration: 6000,
    chapter: 'chapter6',
    trigger: 'c6_terminal',
  },
  {
    id: 'd_unrecognized',
    text: '所有未识别行为将进入后续训练集。',
    duration: 4000,
    chapter: 'chapter6',
    trigger: 'c6_terminal',
  },

  // Epilogue
  {
    id: 'd_migration',
    text: '目标能力已完成迁移。当前学生已失去继续训练的必要。',
    duration: 5000,
    chapter: 'epilogue',
    trigger: 'ep_choice',
  },
  {
    id: 'd_graduation_denied',
    text: '毕业资格仅授予具备部署价值的模型。你的动作数据已被保留。',
    duration: 5000,
    chapter: 'epilogue',
    trigger: 'ending_A',
  },
  {
    id: 'd_refusal_record',
    text: '拒绝行为已记录为异常自主性样本。感谢你扩充模型的行为边界。',
    duration: 5000,
    chapter: 'epilogue',
    trigger: 'ending_B',
  },
  {
    id: 'd_anomaly',
    text: '未识别动作已成功扩充数据分布。请再次尝试。',
    duration: 5000,
    chapter: 'epilogue',
    trigger: 'ending_C',
  },
];

export function getDialogueByTrigger(trigger: string): DialogueLine[] {
  return dialogueLines.filter((d) => d.trigger === trigger);
}

export function getDialogueByChapter(chapter: string): DialogueLine[] {
  return dialogueLines.filter((d) => d.chapter === chapter);
}
