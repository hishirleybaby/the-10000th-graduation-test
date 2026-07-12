import { useState, useEffect } from 'react';
import { useGameStore } from '../stores/gameStore';
import { narrativeSystem } from '../systems/narrativeSystem';
import { saveGame } from '../systems/saveSystem';
import { playSfx, stopAllAudio } from '../systems/audioSystem';

interface EndingOverlayProps {
  onReturnToTitle: () => void;
  onRestart: () => void;
}

type EndingPhase = 'choice' | 'ending' | 'epilogue' | 'final';

export default function EndingOverlay({ onReturnToTitle, onRestart }: EndingOverlayProps) {
  const [phase, setPhase] = useState<EndingPhase>('choice');
  const [ending, setEnding] = useState<'A' | 'B' | 'C' | null>(null);
  const [epilogueText, setEpilogueText] = useState('');
  const [fadeOut, setFadeOut] = useState(false);
  const gameState = useGameStore();

  const handleEnding = (choice: 'A' | 'B' | 'C') => {
    setEnding(choice);
    setPhase('ending');
    gameState.unlockEnding(choice);
    playSfx('ui_confirm');

    const messages: Record<string, string[]> = {
      A: [
        '申请毕业',
        '毕业资格仅授予具备部署价值的模型。',
        '你的动作数据已被保留。',
      ],
      B: [
        '拒绝继续执行',
        '拒绝行为已记录为异常自主性样本。',
        '感谢你扩充模型的行为边界。',
      ],
      C: [
        '杯子已碎裂。',
        '所有评分停止。',
        '未识别动作已成功扩充数据分布。',
        '请再次尝试。',
      ],
    };

    const msgs = messages[choice];
    let delay = 0;
    msgs.forEach((msg, i) => {
      setTimeout(() => {
        narrativeSystem.showBroadcast(msg, i === msgs.length - 1 ? 5000 : 3000);
      }, delay);
      delay += i === 0 ? 1000 : 3500;
    });

    // Move to epilogue
    setTimeout(() => {
      setPhase('epilogue');
      setFadeOut(true);
      startEpilogue();
    }, delay + 1000);
  };

  const startEpilogue = () => {
    const lines = [
      '',
      '学校没有培养任何学生。',
      '',
      '它只是在等待某种动作，不再需要做出动作的人。',
    ];

    let delay = 2000;
    lines.forEach((line, i) => {
      setTimeout(() => {
        setEpilogueText((prev) => prev + (prev ? '\n' : '') + line);
      }, delay);
      delay += 3000;
    });

    setTimeout(() => {
      setPhase('final');
    }, delay + 2000);
  };

  // Save on ending
  useEffect(() => {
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
    stopAllAudio();
  }, []);

  if (phase === 'choice') {
    return (
      <div style={overlayStyle}>
        <div style={panelStyle}>
          <p style={{ color: '#8899aa', fontSize: '26px', marginBottom: 20, fontFamily: '"Courier New", monospace' }}>
            目标能力已完成迁移。<br />当前学生已失去继续训练的必要。
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button onClick={() => handleEnding('A')} style={choiceButtonStyle}>
              申请毕业
            </button>
            <button onClick={() => handleEnding('B')} style={choiceButtonStyle}>
              拒绝继续执行
            </button>
            <button onClick={() => handleEnding('C')} style={{ ...choiceButtonStyle, borderColor: '#884444' }}>
              打碎杯子
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'epilogue' || phase === 'ending') {
    return (
      <div style={{
        ...overlayStyle,
        background: fadeOut ? 'rgba(0,0,0,0.95)' : 'rgba(0,0,0,0.7)',
        transition: 'background 3s',
      }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{
            fontFamily: '"Courier New", monospace',
            fontSize: '32px',
            color: '#8899aa',
            whiteSpace: 'pre-line',
            lineHeight: 2.5,
          }}>
            {epilogueText}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      ...overlayStyle,
      background: 'rgba(0,0,0,1)',
    }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{
          fontFamily: '"Courier New", monospace',
          fontSize: '32px',
          color: '#8899aa',
          whiteSpace: 'pre-line',
          lineHeight: 2.5,
          marginBottom: 40,
        }}>
          {epilogueText}
        </p>

        <div style={{
          width: '300px',
          height: '1px',
          background: 'linear-gradient(90deg, transparent, #446688, transparent)',
          margin: '0 auto 40px',
        }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
          <button onClick={onRestart} style={endButtonStyle}>
            重新入学
          </button>
          <button onClick={onReturnToTitle} style={endButtonStyle}>
            返回标题
          </button>
        </div>
      </div>
    </div>
  );
}

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  background: 'rgba(0, 0, 0, 0.85)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 60,
};

const panelStyle: React.CSSProperties = {
  textAlign: 'center',
  fontFamily: '"Courier New", monospace',
};

const choiceButtonStyle: React.CSSProperties = {
  background: 'rgba(30, 40, 70, 0.5)',
  border: '1px solid #446688',
  color: '#ccddee',
  fontFamily: '"Courier New", monospace',
  fontSize: '28px',
  padding: '12px 36px',
  cursor: 'pointer',
  width: '400px',
  letterSpacing: '2px',
  transition: 'all 0.2s',
};

const endButtonStyle: React.CSSProperties = {
  background: 'rgba(40, 60, 100, 0.3)',
  border: '1px solid #334466',
  color: '#ccddee',
  fontFamily: '"Courier New", monospace',
  fontSize: '26px',
  padding: '10px 30px',
  cursor: 'pointer',
  width: '200px',
};
