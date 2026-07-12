import { useState, useEffect } from 'react';
import { useGameStore } from '../stores/gameStore';
import { useSettingsStore } from '../stores/settingsStore';
import { hasSave, loadGame, deleteSave } from '../systems/saveSystem';
import { lockPointer } from './ThirdPersonController';
import { setMasterVolume } from '../systems/audioSystem';

interface TitleScreenProps {
  onStart: () => void;
}

export default function TitleScreen({ onStart }: TitleScreenProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const [hasExistingSave, setHasExistingSave] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const loadState = useGameStore((s) => s.loadState);
  const setIntroSeen = useGameStore((s) => s.setIntroSeen);

  useEffect(() => {
    setHasExistingSave(hasSave());
  }, []);

  const handleNewGame = () => {
    setIntroSeen();
    onStart();
    setTimeout(() => lockPointer(), 100);
  };

  const handleContinue = () => {
    const save = loadGame();
    if (save) {
      loadState(save.gameState);
      onStart();
      setTimeout(() => lockPointer(), 100);
    }
  };

  const handleDeleteSave = () => {
    deleteSave();
    setHasExistingSave(false);
    setShowDeleteConfirm(false);
  };

  if (showSettings) {
    return (
      <div style={containerStyle}>
        <div style={panelStyle}>
          <h2 style={titleStyle}>设置</h2>
          <SettingsContent onBack={() => setShowSettings(false)} />
        </div>
      </div>
    );
  }

  if (showCredits) {
    return (
      <div style={containerStyle}>
        <div style={panelStyle}>
          <h2 style={titleStyle}>制作说明</h2>
          <p style={textStyle}>
            一款关于具身智能、动作训练与机器能力生产的网页游戏。
          </p>
          <p style={textStyle}>
            本游戏使用 Three.js、React Three Fiber、Vite 和 TypeScript 开发。
          </p>
          <p style={textStyle}>
            所有场景、模型和音效均为程序化生成。
          </p>
          <p style={textStyle}>
            没有学生从这里毕业。<br />
            只有动作被记录。
          </p>
          <button onClick={() => setShowCredits(false)} style={buttonStyle}>返回</button>
        </div>
      </div>
    );
  }

  if (showDeleteConfirm) {
    return (
      <div style={containerStyle}>
        <div style={panelStyle}>
          <h2 style={titleStyle}>确认删除存档？</h2>
          <p style={textStyle}>此操作无法撤销。</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button onClick={handleDeleteSave} style={{ ...buttonStyle, background: '#cc3333' }}>
              确认删除
            </button>
            <button onClick={() => setShowDeleteConfirm(false)} style={buttonStyle}>取消</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{
          fontFamily: '"Courier New", monospace',
          fontSize: '56px',
          color: '#e8e8e8',
          marginBottom: 8,
          letterSpacing: '4px',
        }}>
          《第 10,000 次毕业考试》
        </h1>
        <p style={{
          fontFamily: '"Courier New", monospace',
          fontSize: '28px',
          color: '#8899aa',
          marginBottom: 48,
        }}>
          The 10,000th Graduation Test
        </p>

        {/* Glitch line */}
        <div style={{
          width: '200px',
          height: '1px',
          background: 'linear-gradient(90deg, transparent, #4488ff, transparent)',
          margin: '0 auto 40px',
        }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
          <button onClick={handleNewGame} style={menuButtonStyle}>
            开始训练
          </button>

          {hasExistingSave && (
            <button onClick={handleContinue} style={menuButtonStyle}>
              继续训练
            </button>
          )}

          <button onClick={() => setShowSettings(true)} style={menuButtonStyle}>
            设置
          </button>

          <button onClick={() => setShowCredits(true)} style={menuButtonStyle}>
            制作说明
          </button>

          {hasExistingSave && (
            <button onClick={() => setShowDeleteConfirm(true)} style={{ ...menuButtonStyle, color: '#cc6666' }}>
              清除存档
            </button>
          )}
        </div>

        <p style={{
          fontFamily: '"Courier New", monospace',
          fontSize: '20px',
          color: '#555555',
          marginTop: 60,
        }}>
          身体是智能的第一份作业
        </p>
      </div>
    </div>
  );
}

function SettingsContent({ onBack }: { onBack: () => void }) {
  const settings = useSettingsStore();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, color: '#ccddee', fontFamily: '"Courier New", monospace' }}>
      <label style={labelStyle}>
        主音量
        <input type="range" min="0" max="1" step="0.1" value={settings.masterVolume}
          onChange={(e) => {
            const v = +e.target.value;
            settings.update({ masterVolume: v });
            setMasterVolume(v);
          }}
          style={sliderStyle} />
      </label>
      <label style={labelStyle}>
        <input type="checkbox" checked={settings.voiceEnabled}
          onChange={(e) => settings.update({ voiceEnabled: e.target.checked })} /> 系统语音
      </label>
      <label style={labelStyle}>
        <input type="checkbox" checked={settings.sfxEnabled}
          onChange={(e) => settings.update({ sfxEnabled: e.target.checked })} /> 音效
      </label>
      <label style={labelStyle}>
        <input type="checkbox" checked={settings.subtitleEnabled}
          onChange={(e) => settings.update({ subtitleEnabled: e.target.checked })} /> 字幕
      </label>
      <label style={labelStyle}>
        字号
        <select value={settings.fontSize}
          onChange={(e) => settings.update({ fontSize: e.target.value as 'small' | 'medium' | 'large' })}
          style={selectStyle}>
          <option value="small">小</option>
          <option value="medium">中</option>
          <option value="large">大</option>
        </select>
      </label>
      <label style={labelStyle}>
        鼠标灵敏度
        <input type="range" min="0.5" max="2" step="0.1"
          value={settings.mouseSensitivity}
          onChange={(e) => settings.update({ mouseSensitivity: +e.target.value })}
          style={sliderStyle} />
      </label>
      <label style={labelStyle}>
        <input type="checkbox" checked={settings.glitchEffectsEnabled}
          onChange={(e) => settings.update({ glitchEffectsEnabled: e.target.checked })} /> 画面效果
      </label>
      <label style={labelStyle}>
        <input type="checkbox" checked={settings.highContrast}
          onChange={(e) => settings.update({ highContrast: e.target.checked })} /> 高对比度
      </label>
      <button onClick={onBack} style={buttonStyle}>返回</button>
    </div>
  );
}

const containerStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  background: 'linear-gradient(180deg, #0a0a0f 0%, #1a1a2e 100%)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 100,
  fontFamily: '"Courier New", monospace',
};

const panelStyle: React.CSSProperties = {
  background: 'rgba(20, 20, 40, 0.95)',
  border: '1px solid #334466',
  borderRadius: 4,
  padding: '40px',
  maxWidth: '700px',
  width: '90%',
  textAlign: 'center',
};

const titleStyle: React.CSSProperties = {
  fontFamily: '"Courier New", monospace',
  fontSize: '40px',
  color: '#ccddee',
  marginBottom: 24,
};

const textStyle: React.CSSProperties = {
  fontFamily: '"Courier New", monospace',
  fontSize: '26px',
  color: '#8899aa',
  lineHeight: 1.8,
  marginBottom: 12,
};

const menuButtonStyle: React.CSSProperties = {
  background: 'rgba(40, 60, 100, 0.4)',
  border: '1px solid #334466',
  color: '#ccddee',
  fontFamily: '"Courier New", monospace',
  fontSize: '30px',
  padding: '10px 40px',
  cursor: 'pointer',
  width: '360px',
  transition: 'all 0.2s',
  letterSpacing: '2px',
};

const buttonStyle: React.CSSProperties = {
  background: 'rgba(40, 60, 100, 0.4)',
  border: '1px solid #334466',
  color: '#ccddee',
  fontFamily: '"Courier New", monospace',
  fontSize: '26px',
  padding: '8px 24px',
  cursor: 'pointer',
};

const labelStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 12,
  fontSize: '26px',
};

const sliderStyle: React.CSSProperties = {
  width: '120px',
  accentColor: '#4488ff',
};

const selectStyle: React.CSSProperties = {
  background: '#1a1a2e',
  color: '#ccddee',
  border: '1px solid #334466',
  padding: '4px 8px',
  fontFamily: '"Courier New", monospace',
  fontSize: '22px',
};
