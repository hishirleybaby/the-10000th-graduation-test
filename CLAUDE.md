# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

《第 10,000 次毕业考试》(The 10,000th Graduation Test) — 一款关于具身智能、动作训练与机器能力生产的网页端 3D 第一人称叙事游戏。零外部美术资源，全程序化生成。

## 命令

```bash
npm install          # 安装依赖
npm run dev          # 启动开发服务器 (默认 http://localhost:3000)
npm run build        # TypeScript 编译 + Vite 生产构建
npm run lint         # oxlint 代码检查
npm run preview      # 预览生产构建
```

## 技术栈

- **Vite 8** + **React 19** + **TypeScript 6**
- **React Three Fiber** (`@react-three/fiber`) — React 的 Three.js 渲染器
- **@react-three/drei** — R3F 工具集
- **Three.js 0.185** — 3D 引擎
- **Zustand 5** — 状态管理
- **Web Audio API** — 程序化 Techno 音乐和音效
- **SpeechSynthesis API** — 系统语音朗读
- **localStorage** — 存档

## 架构

### 状态管理

两个 Zustand store：

- **`useGameStore`** (`src/stores/gameStore.ts`) — 核心游戏状态：当前章节、任务 ID、计数器、排名、能力值、已完成任务、解锁结局、标语闪动计数、尾声镜头标记
- **`useSettingsStore`** (`src/stores/settingsStore.ts`) — 设置：音量、语音开关、字幕、字号、鼠标灵敏度、画面效果

### 系统层 (Systems)

`src/systems/` 中的单例类，通过全局导出实例使用：

| 系统 | 文件 | 职责 |
|------|------|------|
| `taskSystem` | `taskSystem.ts` | 当前任务进度、完成/失败、进度更新 |
| `interactionSystem` | `interactionSystem.ts` | 注册/查找可交互物体、抓取/释放、距离检测 |
| `narrativeSystem` | `narrativeSystem.ts` | 广播字幕、评分面板、黑屏、故障、庆祝事件的发布订阅 |
| `audioSystem` | `audioSystem.ts` | Web Audio API Techno 程序化音乐 + 音效 + SpeechSynthesis 朗读 |
| `scoringSystem` | `scoringSystem.ts` | 7 维度评分生成（按章节有不同权重）、矛盾反馈列表 |
| `saveSystem` | `saveSystem.ts` | localStorage 存档读写 |
| `textureSystem` | `textureSystem.ts` | Canvas 2D 生成墙面纹理（樱花/草原/极光等） |

### 任务推进机制

`App.tsx` 的 `advanceTask(currentTaskId)` 是核心任务推进函数。使用 `advanceTaskRef` 模式避免闭包过期。它通过 `window.__advanceTask` 暴露给 InteractionHandler 调用。关键流程：

1. 玩家按 E / 自动注视 → InteractionHandler 检测完成条件
2. InteractionHandler 调用 `window.__advanceTask(taskId)`
3. `advanceTask` 生成评分、更新计数器、检查章节转换
4. 特殊章节转换在 advanceTask 中硬编码处理（详见下方章节流程）
5. 默认任务推进读取 `nextTaskId`，500ms 后切换到下一任务

**注意**：E 键的放置逻辑不依赖当前任务类型——只要手里有物体就能放下。杯子自动吸附到 `[2, 0.79, -1]`，箱子放到玩家前方。搬运任务的 `occupiedZones` Set 追踪已占用区域，避免多个箱子堆叠。

### 结局系统

三种结局各有独立结算动画（`EndingOverlay.tsx`），持续约 4-5 秒后自动过渡到统一尾声：

- **A 申请毕业**：蓝白色数据归档界面，数据流粒子 + 进度条 + "数据迁移完成"
- **B 拒绝任务**：红色故障扫描线 + 画面抖动 + 警示灯闪烁 + "异常样本已记录"
- **C 打碎杯子**：SVG 屏幕裂纹 + 碎片粒子飞散 + 系统静默 + 杯子重新生成

尾声镜头接管：选择结局后 `epilogueCameraActive` 标记触发 `EpilogueCameraEffect`，镜头自动平滑移动到训练室角落，播放开场动作回放，新机器人从门口走入。

### 场景路由

`GameCanvas.tsx` 的 `SceneSwitcher` 根据 `currentChapter` 切换 3D 场景：

- `chapter1/2/4/5` → `TrainingRoom`（带不同视觉参数）
- `chapter3` → `WarehouseRoom`（仓储教室）
- `chapter3b` → `AdvancedRoom`（综合考核室）
- `chapter6` → `MaintenanceCorridor`（维护通道）
- `epilogue` → `FinalRoom`（终局训练室）

### 交互系统

`InteractionHandler` 是所有交互的中枢：

- **抓取**：按 E 时如果 `interactionSystem.nearestObject` 是可拾取物体则抓取
- **放置**：按 E 时如果已持有物体则放置。杯子自动吸附到右边桌子 `[2, 0.79, -1]`，箱子放到前方
- **注视任务**：`look_at_object` 类型任务自动检测 —— 持续注视目标 1 秒自动完成，显示进度条
- **搬运任务**：`carry_multiple` 类型每次放置递增计数器，达到要求数量后推进任务
- **R 键**：重置手中物体位置
- **庆典**：`ConfettiOverlay` 组件在第三章成为"毕业候选者"时触发白色纸片飘落
- **注视进度条**：`look_at_object` 任务在屏幕中央显示 `█░░░` 进度条，1 秒注视完成

### 3D 物体注册

所有可交互 3D 物体（Cup、BoxObject、TargetZone、ScreenPanel）在 `useEffect` 中调用 `interactionSystem.register()`，提供 id、mesh、type、isPickable 等属性。InteractionHandler 的 500ms 定时器为已注册物体设置 `onInteract` 回调。

**已知陷阱**：场景切换时 TrainingRoom 因 `key={chapter}` 变化而重新挂载，旧物体 unregister、新物体 register，但 `onInteract` 需要等下一个定时器周期（最多 500ms）才绑定。为避开此竞态，`pick_up` 类型任务在 E 键抓起时直接调用 `advanceCurrentTask()`，不依赖 `onInteract` 回调。放置时 `cup` 类型自动下调 y 坐标 0.08 补偿杯子内部柱体偏移，`carry_multiple` 用 `occupiedZones` Set 追踪已占用区域（任务切换时清空）。

### 玩家控制器

`ThirdPersonController` — 第三人称视角，EVA 风格机器人模型（`RobotFemale`），WASD 移动 + 鼠标旋转视角 + 指针锁定。

### 章节流程与任务 ID 链

```
ch1: c1_look_cup → c1_pickup → c1_place ──→ ch2
ch2: c2_pick1 → c2_place1 → c2_pick2 → c2_place2 → c2_pick3 → c2_place3 ──→ ch3
ch3: c3_start (搬运3箱) ──→ ch3b
ch3b: c3b_start → c3b_buttons → c3b_robots ──→ 庆典 → ch4
ch4: c4_retrain → c4_place ──→ ch5
ch5: c5_final → c5_contradict (矛盾要求/停电) ──→ ch6
ch6: c6_terminal (注视终端) ──→ epilogue
epilogue: ep_choice (三种结局按钮)
```

章节切换点（硬编码在 advanceTask 中）：
- `c1_place` → 能力升级，进入 ch2
- `c2_place3` → 进入 ch3 仓储教室
- `c3_start` → 进入 ch3b 综合考核
- `c3b_robots` → 庆典纸片 → ch4 标准更新
- `c4_place` → 进入 ch5 第 9999 次
- `c5_contradict` → 矛盾反馈 → 停电 → ch6 维护通道
- `c6_terminal` → 进入 epilogue 结局选择

### 关键类型

`src/types/game.ts` 定义了所有核心类型：`ChapterId`、`TaskDef`、`ScoreDimensions`（7维评分）、`PlayerAbilities`（速度/范围/视野/冲刺等）、`GameState`、`SettingsState`。
