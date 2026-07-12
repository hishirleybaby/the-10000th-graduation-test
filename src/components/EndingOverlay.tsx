import { useState, useEffect } from 'react';
import { useGameStore } from '../stores/gameStore';
import { narrativeSystem } from '../systems/narrativeSystem';
import { saveGame } from '../systems/saveSystem';
import { playSfx, stopAllAudio } from '../systems/audioSystem';

interface EndingOverlayProps {
  onReturnToTitle: () => void;
  onRestart: () => void;
}

type EndingPhase = 'choice' | 'text' | 'animation' | 'epilogue' | 'final';

export default function EndingOverlay({ onReturnToTitle, onRestart }: EndingOverlayProps) {
  const [phase, setPhase] = useState<EndingPhase>('choice');
  const [ending, setEnding] = useState<'A' | 'B' | 'C' | null>(null);
  const [epilogueText, setEpilogueText] = useState('');
  const [animFrame, setAnimFrame] = useState(0);
  const gameState = useGameStore();

  const handleEnding = (choice: 'A' | 'B' | 'C') => {
    setEnding(choice);
    setPhase('text');
    gameState.unlockEnding(choice);

    // Play ending-specific SFX
    if (choice === 'C') {
      playSfx('glass_break');
    } else {
      playSfx('ui_confirm');
    }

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
        narrativeSystem.showBroadcast(msg, i === msgs.length - 1 ? 4000 : 2500);
      }, delay);
      delay += i === 0 ? 800 : 3000;
    });

    // Move to animation phase
    setTimeout(() => {
      setPhase('animation');
      startAnimation(choice);
    }, delay + 1500);
  };

  const startAnimation = (choice: 'A' | 'B' | 'C') => {
    // Animate frames for ~5 seconds
    let frame = 0;
    const totalFrames = choice === 'C' ? 8 : 6;
    const interval = setInterval(() => {
      frame++;
      setAnimFrame(frame);
      if (frame >= totalFrames) {
        clearInterval(interval);
        // Move to epilogue
        setTimeout(() => {
          gameState.setEpilogueCamera(true);
          setPhase('epilogue');
          startEpilogue();
        }, 500);
      }
    }, 700);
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

  // === PHASE: Choice ===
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

  // === PHASE: Text (shared) ===
  if (phase === 'text') {
    return (
      <div style={overlayStyle}>
        <div style={{ textAlign: 'center' }} />
      </div>
    );
  }

  // === PHASE: Animation (ending-specific) ===
  if (phase === 'animation' && ending) {
    return <EndingAnimation ending={ending} frame={animFrame} />;
  }

  // === PHASE: Epilogue ===
  if (phase === 'epilogue') {
    return (
      <div style={{
        ...overlayStyle,
        background: 'rgba(0,0,0,0.95)',
        transition: 'background 3s',
      }}>
        <div style={{ textAlign: 'center' }}>
          <p style={epilogueTextStyle}>
            {epilogueText}
          </p>
        </div>
      </div>
    );
  }

  // === PHASE: Final ===
  return (
    <div style={{ ...overlayStyle, background: 'rgba(0,0,0,1)' }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ ...epilogueTextStyle, marginBottom: 40 }}>
          {epilogueText}
        </p>

        <div style={{
          width: '300px', height: '1px',
          background: 'linear-gradient(90deg, transparent, #446688, transparent)',
          margin: '0 auto 40px',
        }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
          <button onClick={onRestart} style={endButtonStyle}>重新入学</button>
          <button onClick={onReturnToTitle} style={endButtonStyle}>返回标题</button>
        </div>
      </div>
    </div>
  );
}

// === Ending-specific animation components ===

function EndingAnimation({ ending, frame }: { ending: 'A' | 'B' | 'C'; frame: number }) {
  switch (ending) {
    case 'A':
      return <ArchiveAnimation frame={frame} />;
    case 'B':
      return <AnomalyAnimation frame={frame} />;
    case 'C':
      return <ShatterAnimation frame={frame} />;
  }
}

// A: 申请毕业 — clean system archive, data streams flowing upward
function ArchiveAnimation({ frame }: { frame: number }) {
  const lines = Array.from({ length: 20 }, (_, i) => i);
  const text = frame === 0 ? '归档中...' :
    frame === 1 ? '动作数据 ████████░░ 80%' :
    frame === 2 ? '轨迹数据 ██████████ 100%' :
    frame === 3 ? '部署价值评估：待定' :
    frame === 4 ? '数据迁移完成' :
    '目标能力已归档';

  return (
    <div style={{
      ...animOverlayStyle,
      background: 'linear-gradient(180deg, rgba(0,10,30,0.95) 0%, rgba(0,20,50,0.95) 100%)',
    }}>
      {/* Data stream particles */}
      {frame < 4 && lines.map((i) => (
        <div key={i} style={{
          position: 'absolute',
          left: `${10 + (i % 10) * 9}%`,
          top: `${-5 + (frame * 20) + (i * 7) % 110}%`,
          width: '2px',
          height: `${15 + Math.random() * 30}px`,
          background: `rgba(68, 136, 255, ${0.3 + Math.random() * 0.5})`,
          animation: 'dataStreamUp 0.5s linear infinite',
        }} />
      ))}

      <div style={{ textAlign: 'center', zIndex: 1 }}>
        {/* Central status */}
        <div style={{
          fontFamily: '"Courier New", monospace',
          fontSize: '36px',
          color: '#4488ff',
          marginBottom: 20,
          border: '2px solid #4488ff',
          padding: '16px 32px',
          display: 'inline-block',
        }}>
          {text}
        </div>

        {/* Progress bar */}
        {frame < 4 && (
          <div style={{
            width: '400px', height: '3px', background: '#112244',
            margin: '20px auto', borderRadius: 2,
          }}>
            <div style={{
              height: '100%',
              width: `${(frame + 1) * 25}%`,
              background: '#4488ff',
              borderRadius: 2,
              transition: 'width 0.6s',
            }} />
          </div>
        )}

        {/* Final message */}
        {frame >= 4 && (
          <p style={{ color: '#6688aa', fontSize: '24px', fontFamily: '"Courier New", monospace', marginTop: 16 }}>
            你的动作数据已被保留。
          </p>
        )}
      </div>

      <style>{`
        @keyframes dataStreamUp {
          0% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(-120px); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

// B: 拒绝任务 — red glitch anomaly recording
function AnomalyAnimation({ frame }: { frame: number }) {
  const texts = [
    '异常行为检测...',
    '⚠ 偏离标准动作序列',
    '⚠ 自主决策已触发',
    '异常样本 ██████████',
    '行为边界已扩充',
    '感谢你扩充模型的行为边界。',
  ];

  return (
    <div style={{
      ...animOverlayStyle,
      background: 'linear-gradient(180deg, rgba(20,0,0,0.95) 0%, rgba(30,5,5,0.95) 100%)',
    }}>
      {/* Glitch scanlines */}
      {frame < 4 && (
        <div style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
          background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,0,0,0.05) 2px, rgba(255,0,0,0.05) 4px)',
          pointerEvents: 'none',
        }} />
      )}

      {/* Red flash */}
      {frame === 2 && (
        <div style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(255,0,0,0.15)',
          animation: 'redFlash 0.3s ease-out',
          pointerEvents: 'none',
        }} />
      )}

      <div style={{ textAlign: 'center', zIndex: 1 }}>
        {/* Glitch text */}
        <div style={{
          fontFamily: '"Courier New", monospace',
          fontSize: '36px',
          color: frame >= 4 ? '#cc6644' : '#ff4444',
          marginBottom: 20,
          border: `2px solid ${frame >= 4 ? '#884444' : '#ff4444'}`,
          padding: '16px 32px',
          display: 'inline-block',
          transform: frame === 1 || frame === 3 ? 'translate(3px, -2px)' : 'none',
        }}>
          {texts[Math.min(frame, texts.length - 1)]}
        </div>

        {/* Warning indicators */}
        {frame < 4 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 16 }}>
            {['⚠', '!', '⚠'].map((s, i) => (
              <span key={i} style={{
                color: i === frame % 3 ? '#ff4444' : '#662222',
                fontSize: '32px',
                transition: 'color 0.3s',
              }}>{s}</span>
            ))}
          </div>
        )}

        {frame >= 4 && (
          <p style={{ color: '#aa7766', fontSize: '24px', fontFamily: '"Courier New", monospace', marginTop: 16 }}>
            拒绝行为已记录为异常自主性样本。
          </p>
        )}
      </div>

      <style>{`
        @keyframes redFlash {
          0% { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}

// C: 打碎杯子 — crack effect, silence, cup regenerates
function ShatterAnimation({ frame }: { frame: number }) {
  const texts = [
    '杯子碎裂',
    '评分系统离线',
    '...',
    '未识别动作',
    '数据分布已扩充',
    '杯子已重新生成',
    '',
    '请再次尝试。',
  ];

  return (
    <div style={{
      ...animOverlayStyle,
      background: frame < 2
        ? 'linear-gradient(180deg, rgba(10,0,0,0.9) 0%, rgba(20,5,5,0.9) 100%)'
        : 'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(5,5,10,0.95) 100%)',
    }}>
      {/* Screen crack effect */}
      {frame < 3 && (
        <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
             viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1="30" y1="0" x2="45" y2="35" stroke="rgba(255,255,255,0.4)" strokeWidth="0.3" />
          <line x1="45" y1="35" x2="55" y2="60" stroke="rgba(255,255,255,0.3)" strokeWidth="0.2" />
          <line x1="45" y1="35" x2="70" y2="20" stroke="rgba(255,255,255,0.3)" strokeWidth="0.2" />
          <line x1="55" y1="60" x2="40" y2="80" stroke="rgba(255,255,255,0.25)" strokeWidth="0.15" />
          <line x1="55" y1="60" x2="80" y2="75" stroke="rgba(255,255,255,0.2)" strokeWidth="0.15" />
          {frame >= 2 && (
            <>
              <line x1="30" y1="0" x2="48" y2="38" stroke="rgba(255,255,255,0.5)" strokeWidth="0.4" />
              <line x1="45" y1="35" x2="58" y2="63" stroke="rgba(255,255,255,0.4)" strokeWidth="0.3" />
            </>
          )}
        </svg>
      )}

      {/* Glass shatter particles */}
      {frame < 2 && Array.from({ length: 12 }, (_, i) => (
        <div key={i} style={{
          position: 'absolute',
          left: `${40 + (i % 4) * 8}%`,
          top: `${30 + (i % 3) * 12}%`,
          width: `${4 + Math.random() * 8}px`,
          height: `${3 + Math.random() * 6}px`,
          background: 'rgba(255,255,255,0.6)',
          transform: `rotate(${Math.random() * 180}deg) translate(${(frame * 15) * (i % 2 ? 1 : -1)}px, ${frame * 10}px)`,
          transition: 'transform 0.5s ease-out',
        }} />
      ))}

      <div style={{ textAlign: 'center', zIndex: 1 }}>
        <div style={{
          fontFamily: '"Courier New", monospace',
          fontSize: '36px',
          color: frame < 2 ? '#ff6644' : frame < 5 ? '#888888' : '#aaaaaa',
          marginBottom: 20,
          border: `2px solid ${frame < 2 ? '#884444' : frame < 5 ? '#444444' : '#556644'}`,
          padding: '16px 32px',
          display: 'inline-block',
          transition: 'all 0.6s',
        }}>
          {texts[Math.min(frame, texts.length - 1)]}
        </div>

        {/* Silence indicator */}
        {frame >= 2 && frame < 5 && (
          <p style={{ color: '#555555', fontSize: '20px', fontFamily: '"Courier New", monospace', marginTop: 16 }}>
            系统无响应
          </p>
        )}

        {/* Regeneration */}
        {frame >= 5 && (
          <p style={{ color: '#88aa88', fontSize: '24px', fontFamily: '"Courier New", monospace', marginTop: 16 }}>
            未识别动作已成功扩充数据分布。
          </p>
        )}
      </div>
    </div>
  );
}

// === Shared styles ===

const animOverlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0, left: 0,
  width: '100vw', height: '100vh',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 60,
  overflow: 'hidden',
};

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0, left: 0,
  width: '100vw', height: '100vh',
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

const epilogueTextStyle: React.CSSProperties = {
  fontFamily: '"Courier New", monospace',
  fontSize: '32px',
  color: '#8899aa',
  whiteSpace: 'pre-line',
  lineHeight: 2.5,
};
