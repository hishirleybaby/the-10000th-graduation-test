import { useState, useEffect } from 'react';
import { unlockPointer, lockPointer } from './ThirdPersonController';
import { resetSceneObjects } from './InteractionHandler';
import { useGameStore } from '../stores/gameStore';
import { useSettingsStore } from '../stores/settingsStore';
import { saveGame } from '../systems/saveSystem';
import { setMasterVolume } from '../systems/audioSystem';

interface PauseMenuProps {
  onReturnToTitle: () => void;
}

export default function PauseMenu({ onReturnToTitle }: PauseMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const gameState = useGameStore();
  const settings = useSettingsStore();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        setIsOpen((prev) => {
          if (prev) {
            // Closing menu
            lockPointer();
            return false;
          } else {
            unlockPointer();
            setShowSettings(false);
            return true;
          }
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleReturnToTitle = () => {
    // Save before quitting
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
    setIsOpen(false);
    onReturnToTitle();
  };

  if (!isOpen) return null;

  if (showSettings) {
    return (
      <div style={overlayStyle}>
        <div style={menuStyle}>
          <h2 style={titleStyle}>设置</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <label style={rowStyle}>
              主音量
              <input
                type="range" min="0" max="1" step="0.1"
                value={settings.masterVolume}
                onChange={(e) => {
                  const v = +e.target.value;
                  settings.update({ masterVolume: v });
                  setMasterVolume(v);
                }}
                style={{ width: 120, accentColor: '#4488ff' }}
              />
            </label>
            <label style={rowStyle}>
              <input type="checkbox" checked={settings.voiceEnabled}
                onChange={(e) => settings.update({ voiceEnabled: e.target.checked })} />
              系统语音
            </label>
            <label style={rowStyle}>
              <input type="checkbox" checked={settings.sfxEnabled}
                onChange={(e) => settings.update({ sfxEnabled: e.target.checked })} />
              音效
            </label>
            <label style={rowStyle}>
              <input type="checkbox" checked={settings.subtitleEnabled}
                onChange={(e) => settings.update({ subtitleEnabled: e.target.checked })} />
              字幕
            </label>
            <label style={rowStyle}>
              字号
              <select value={settings.fontSize}
                onChange={(e) => settings.update({ fontSize: e.target.value as 'small' | 'medium' | 'large' })}
                style={selectStyle}>
                <option value="small">小</option>
                <option value="medium">中</option>
                <option value="large">大</option>
              </select>
            </label>
            <label style={rowStyle}>
              鼠标灵敏度
              <input type="range" min="0.5" max="2" step="0.1"
                value={settings.mouseSensitivity}
                onChange={(e) => settings.update({ mouseSensitivity: +e.target.value })}
                style={{ width: 120, accentColor: '#4488ff' }} />
            </label>
            <label style={rowStyle}>
              <input type="checkbox" checked={settings.glitchEffectsEnabled}
                onChange={(e) => settings.update({ glitchEffectsEnabled: e.target.checked })} />
              画面效果
            </label>
            <label style={rowStyle}>
              <input type="checkbox" checked={settings.highContrast}
                onChange={(e) => settings.update({ highContrast: e.target.checked })} />
              高对比度
            </label>
          </div>
          <button onClick={() => setShowSettings(false)} style={buttonStyle}>返回</button>
        </div>
      </div>
    );
  }

  return (
    <div style={overlayStyle}>
      <div style={menuStyle}>
        <h2 style={titleStyle}>暂停</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button onClick={() => { setIsOpen(false); lockPointer(); }} style={buttonStyle}>
            继续
          </button>
          <button onClick={() => {
            resetSceneObjects();
            const taskId = gameState.currentTaskId;
            if (taskId) {
              gameState.setTask(taskId);
            }
            setIsOpen(false);
            lockPointer();
          }} style={buttonStyle}>
            重新开始当前任务
          </button>
          <button onClick={() => setShowSettings(true)} style={buttonStyle}>
            设置
          </button>
          <button onClick={handleReturnToTitle} style={{ ...buttonStyle, color: '#cc6666' }}>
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
  background: 'rgba(0, 0, 0, 0.7)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 50,
};

const menuStyle: React.CSSProperties = {
  background: 'rgba(15, 20, 40, 0.95)',
  border: '1px solid #334466',
  borderRadius: 4,
  padding: '30px 40px',
  minWidth: '480px',
  textAlign: 'center',
  fontFamily: '"Courier New", monospace',
};

const titleStyle: React.CSSProperties = {
  color: '#ccddee',
  fontSize: '36px',
  marginBottom: 24,
  fontFamily: '"Courier New", monospace',
};

const buttonStyle: React.CSSProperties = {
  background: 'rgba(40, 60, 100, 0.3)',
  border: '1px solid #334466',
  color: '#ccddee',
  fontFamily: '"Courier New", monospace',
  fontSize: '26px',
  padding: '10px 20px',
  cursor: 'pointer',
  width: '100%',
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  color: '#aabbcc',
  fontSize: '26px',
  fontFamily: '"Courier New", monospace',
};

const selectStyle: React.CSSProperties = {
  background: '#1a1a2e',
  color: '#ccddee',
  border: '1px solid #334466',
  padding: '4px 8px',
  fontFamily: '"Courier New", monospace',
};
