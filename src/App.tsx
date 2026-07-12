import { useState, useEffect, useCallback, useRef } from 'react';
import GameCanvas from './components/GameCanvas';
import TitleScreen from './components/TitleScreen';
import TaskHUD from './components/TaskHUD';
import DialogueOverlay from './components/DialogueOverlay';
import ScorePanel from './components/ScorePanel';
import PauseMenu from './components/PauseMenu';
import EndingOverlay from './components/EndingOverlay';
import ConfettiOverlay from './components/ConfettiOverlay';
import { useGameStore } from './stores/gameStore';
import { useSettingsStore } from './stores/settingsStore';
import { getTask } from './data/tasks';
import { taskSystem } from './systems/taskSystem';
import { narrativeSystem } from './systems/narrativeSystem';
import { generateScore, getContradictoryFeedback } from './systems/scoringSystem';
import { interactionSystem } from './systems/interactionSystem';
import { playSfx, playMusic, setMasterVolume } from './systems/audioSystem';
import { saveGame } from './systems/saveSystem';
import { chapterConfigs } from './data/chapters';

type Screen = 'title' | 'game';

export default function App() {
  const [screen, setScreen] = useState<Screen>('title');
  const [showEnding, setShowEnding] = useState(false);

  const gameState = useGameStore();
  const settings = useSettingsStore();

  // Auto-save periodically
  useEffect(() => {
    if (screen !== 'game') return;
    const interval = setInterval(() => {
      saveGame({
        currentChapter: gameState.currentChapter,
        currentTaskId: gameState.currentTaskId,
        counter: gameState.counter,
        playerAbilities: gameState.playerAbilities,
        completedTasks: gameState.completedTasks,
        unlockedEndings: gameState.unlockedEndings,
        rank: gameState.rank,
        totalRanks: gameState.totalRanks,
      });
    }, 15000);
    return () => clearInterval(interval);
  }, [screen, gameState]);

  // Apply volume
  useEffect(() => {
    setMasterVolume(settings.masterVolume);
  }, [settings.masterVolume]);

  const startGame = useCallback(() => {
    setScreen('game');
    if (!gameState.currentTaskId) {
      gameState.setChapter('chapter1');
      gameState.setTask('c1_look_cup');
      gameState.setRank(4096, 4096);
      gameState.setCounter(0);
      taskSystem.startTask('c1_look_cup');
      playMusic('ambient_clean');
      setTimeout(() => {
        narrativeSystem.showBroadcast(
          '欢迎来到人形机器人学校。身体是智能的第一份作业。完成 10,000 次有效动作，即可获得毕业资格。',
          5000
        );
      }, 1500);
    } else {
      taskSystem.startTask(gameState.currentTaskId);
      const config = chapterConfigs[gameState.currentChapter];
      if (config) playMusic(config.backgroundMusic);
    }
  }, [gameState]);

  const returnToTitle = useCallback(() => {
    setScreen('title');
    setShowEnding(false);
    gameState.setTask(null);
  }, [gameState]);

  const restartGame = useCallback(() => {
    gameState.resetGame();
    gameState.setChapter('chapter1');
    gameState.setTask('c1_look_cup');
    gameState.setRank(4096, 4096);
    gameState.setCounter(0);
    taskSystem.startTask('c1_look_cup');
    interactionSystem.reset();
    playMusic('ambient_clean');
    setScreen('game');
    setShowEnding(false);
    setTimeout(() => {
      narrativeSystem.showBroadcast(
        '欢迎来到人形机器人学校。身体是智能的第一份作业。完成 10,000 次有效动作，即可获得毕业资格。',
        5000
      );
    }, 1500);
  }, [gameState]);

  // Ref to keep advanceTask always available, avoiding useEffect delete/set race
  const advanceTaskRef = useRef<(taskId: string) => void>(() => {});

  const advanceTask = useCallback((currentTaskId: string) => {
    const task = getTask(currentTaskId);
    if (!task) return;
    const scores = generateScore(gameState.currentChapter);
    gameState.addScore(currentTaskId, scores);

    if (task.objectiveType !== 'trigger_event') {
      narrativeSystem.emit({ type: 'score_panel', data: { scores, taskTitle: task.title } });
      playSfx('task_complete');
    }
    // Flash slogan on each task completion
    gameState.triggerSloganFlash();
    if (task.completionMessage) {
      narrativeSystem.showBroadcast(task.completionMessage, 2500);
    }

    if (task.counterValue > 0) {
      gameState.setCounter(task.counterValue);
    }
    gameState.completeTask(currentTaskId);

    // Chapter transition logic
    const nextId = task.nextTaskId;

    // Reset cup to original position on left table for next task,
    // UNLESS the next task also targets the same cup (e.g. pickup → place flow).
    const nextTask = nextId ? getTask(nextId) : null;
    const cup = interactionSystem.getObject('training_cup');
    if (cup) {
      const isGrabbed = interactionSystem.getGrabbedObject()?.id === 'training_cup';
      const nextTaskSameCup = nextTask?.targetObject === 'training_cup' || nextTask?.objectiveType === 'place_in_zone';
      if (!isGrabbed || !nextTaskSameCup) {
        if (interactionSystem.getGrabbedObject()) {
          interactionSystem.releaseObject();
        }
        cup.mesh.position.copy(cup.originalPosition);
        cup.isGrabbed = false;
      }
    }

    if (currentTaskId === 'c1_place') {
      gameState.setChapter('chapter2');
      const cfg = chapterConfigs.chapter2;
      if (cfg.abilitiesUpdate) {
        for (const [k, v] of Object.entries(cfg.abilitiesUpdate)) {
          gameState.setAbility(k as keyof typeof cfg.abilitiesUpdate, v as never);
        }
      }
      if (cfg.rankUpdate) gameState.setRank(cfg.rankUpdate.rank, cfg.rankUpdate.total);
      // Reset cup to left table for chapter 2 pickup tasks
      const trainingCup = interactionSystem.getObject('training_cup');
      if (trainingCup) {
        if (interactionSystem.getGrabbedObject()?.id === 'training_cup') {
          interactionSystem.releaseObject();
        }
        trainingCup.mesh.position.copy(trainingCup.originalPosition);
        trainingCup.isGrabbed = false;
      }
      playMusic('ambient_clean');
      playSfx('rank_up');
      narrativeSystem.showBroadcast('能力升级：移动速度提升、操作范围增加、冲刺解锁。计数器：7 / 10,000', 4000);
      setTimeout(() => { gameState.setTask('c2_pick1'); taskSystem.startTask('c2_pick1'); }, 3500);
      return;
    }

    if (currentTaskId === 'c2_place3') {
      gameState.setChapter('chapter3');
      const cfg = chapterConfigs.chapter3;
      if (cfg.abilitiesUpdate) {
        for (const [k, v] of Object.entries(cfg.abilitiesUpdate)) {
          gameState.setAbility(k as keyof typeof cfg.abilitiesUpdate, v as never);
        }
      }
      if (cfg.rankUpdate) gameState.setRank(cfg.rankUpdate.rank, cfg.rankUpdate.total);
      playMusic('ambient_triumph');
      playSfx('rank_up');
      narrativeSystem.showBroadcast('综合排名：1 / 4,096。毕业候选资格已解锁。', 5000);
      setTimeout(() => { gameState.setTask('c3_start'); taskSystem.startTask('c3_start'); }, 4000);
      return;
    }

    // Chapter 3 warehouse → Chapter 3b advanced
    if (currentTaskId === 'c3_start') {
      gameState.setChapter('chapter3b');
      playMusic('ambient_triumph');
      narrativeSystem.showBroadcast('搬运考核通过。进入综合能力考核中心。', 4000);
      setTimeout(() => { gameState.setTask('c3b_start'); taskSystem.startTask('c3b_start'); }, 3500);
      return;
    }

    // Chapter 3b robots → celebration then standard update
    if (currentTaskId === 'c3b_robots') {
      narrativeSystem.triggerCelebration('毕业候选者');
      narrativeSystem.showBroadcast('毕业候选者', 3000);
      playMusic('ambient_triumph');
      playSfx('rank_up');
      setTimeout(() => {
        gameState.setChapter('chapter4');
        const cfg = chapterConfigs.chapter4;
        if (cfg.abilitiesUpdate) {
          for (const [k, v] of Object.entries(cfg.abilitiesUpdate)) {
            gameState.setAbility(k as keyof typeof cfg.abilitiesUpdate, v as never);
          }
        }
        if (cfg.rankUpdate) gameState.setRank(cfg.rankUpdate.rank, cfg.rankUpdate.total);
        playMusic('ambient_dark');
        playSfx('error');
        narrativeSystem.showBroadcast('基础模型已更新。评价标准重新校准。排名：4096 / 4096。历史成绩不代表当前能力。', 6000);
        setTimeout(() => { gameState.setTask('c4_retrain'); taskSystem.startTask('c4_retrain'); }, 5000);
      }, 5000);
      return;
    }

    if (currentTaskId === 'c4_place') {
      gameState.setChapter('chapter5');
      gameState.setCounter(9999);
      gameState.setTask(null); // Clear task during transition
      // Reset cup to left table for chapter 5 pickup
      const trainingCup = interactionSystem.getObject('training_cup');
      if (trainingCup) {
        if (interactionSystem.getGrabbedObject()?.id === 'training_cup') {
          interactionSystem.releaseObject();
        }
        trainingCup.mesh.position.copy(trainingCup.originalPosition);
        trainingCup.isGrabbed = false;
      }
      playMusic('ambient_dark');
      setTimeout(() => {
        gameState.setTask('c5_final');
        taskSystem.startTask('c5_final');
        narrativeSystem.showBroadcast('请根据全部标准完成本次动作：必须快速。不得急促。必须自然。必须稳定。', 5000);
      }, 800);
      return;
    }

    if (currentTaskId === 'c5_contradict') {
      const contradictions = getContradictoryFeedback();
      contradictions.forEach((msg, i) => {
        setTimeout(() => narrativeSystem.showBroadcast(msg, 2000), i * 700);
      });
      setTimeout(() => {
        narrativeSystem.triggerBlackout();
        playSfx('error');
      }, contradictions.length * 700 + 500);
      setTimeout(() => {
        gameState.setChapter('chapter6');
        playMusic('ambient_industrial');
        interactionSystem.reset();
        gameState.setTask('c6_terminal');
        taskSystem.startTask('c6_terminal');
      }, contradictions.length * 700 + 3000);
      return;
    }

    if (currentTaskId === 'c6_terminal') {
      gameState.setChapter('epilogue');
      gameState.setCounter(10000);
      setTimeout(() => {
        gameState.setTask('ep_choice');
        taskSystem.startTask('ep_choice');
        playMusic('silence');
        setShowEnding(true);
      }, 3000);
      return;
    }

    // Default advance
    if (nextId) {
      setTimeout(() => {
        gameState.setTask(nextId);
        taskSystem.startTask(nextId);
        if (nextId === 'c5_contradict') {
          // Auto-trigger contradict event after a moment
          setTimeout(() => advanceTask('c5_contradict'), 2000);
        }
      }, 500);
    }
  }, [gameState]);

  // Keep ref current on every render
  advanceTaskRef.current = advanceTask;

  // Expose advance function globally — uses ref to avoid stale/undefined during re-renders
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__advanceTask = (taskId: string) => {
      advanceTaskRef.current(taskId);
    };
    // No cleanup — the wrapper never goes stale since it reads the ref
  }, []);

  if (screen === 'title') {
    return <TitleScreen onStart={startGame} />;
  }

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: '#000' }}>
      {showEnding ? (
        <EndingOverlay onReturnToTitle={returnToTitle} onRestart={restartGame} />
      ) : (
        <>
          <GameCanvas />
          <TaskHUD />
          <DialogueOverlay />
          <ScorePanel />
          <ConfettiOverlay />
          <PauseMenu onReturnToTitle={returnToTitle} />

          {/* Crosshair */}
          <div style={{
            position: 'fixed', top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none', zIndex: 5,
          }}>
            <div style={{ width: '24px', height: '24px', position: 'relative' }}>
              <div style={{ position: 'absolute', top: '50%', left: 0, width: '100%', height: '2px', background: 'rgba(255,255,255,0.5)' }} />
              <div style={{ position: 'absolute', left: '50%', top: 0, width: '2px', height: '100%', background: 'rgba(255,255,255,0.5)' }} />
            </div>
          </div>

          {/* Controls hint */}
          <div style={{
            position: 'fixed', bottom: '24px', width: '100%',
            textAlign: 'center', pointerEvents: 'none', zIndex: 5,
          }}>
            <span style={{
              fontFamily: '"Courier New", monospace',
              fontSize: '20px', color: 'rgba(255,255,255,0.4)',
            }}>
              WASD 移动 (A右/D左) | 鼠标 观察 | E 交互 | Shift 冲刺 | R 重置 | Esc 暂停
            </span>
          </div>
        </>
      )}
    </div>
  );
}
