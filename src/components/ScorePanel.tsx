import { useState, useEffect } from 'react';
import { narrativeSystem } from '../systems/narrativeSystem';
import { ScoreDimensions } from '../types/game';
import { formatScoreLabel, scoreToPercent, scoreToGrade } from '../systems/scoringSystem';

interface ScorePanelData {
  scores: ScoreDimensions;
  taskTitle?: string;
}

export default function ScorePanel() {
  const [data, setData] = useState<ScorePanelData | null>(null);
  const [visible, setVisible] = useState(false);
  const [contradictory, setContradictory] = useState<string[]>([]);

  useEffect(() => {
    const sub = narrativeSystem.subscribe((event) => {
      if (event.type === 'score_panel' && event.data) {
        setData(event.data as ScorePanelData);
        setVisible(true);
        setTimeout(() => setVisible(false), 5000);
      }
    });

    return () => sub();
  }, []);

  if (!visible || !data) return null;

  const dims = Object.entries(data.scores) as [keyof ScoreDimensions, number][];

  return (
    <div style={{
      position: 'fixed',
      top: '50%',
      right: '30px',
      transform: 'translateY(-50%)',
      zIndex: 30,
      pointerEvents: 'none',
    }}>
      <div style={{
        background: 'rgba(0, 10, 30, 0.9)',
        border: '1px solid #334466',
        borderRadius: 4,
        padding: '20px',
        minWidth: '320px',
        fontFamily: '"Courier New", monospace',
      }}>
        <div style={{ color: '#8899aa', fontSize: '22px', marginBottom: 12 }}>
          评分报告
        </div>
        {dims.map(([key, value]) => (
          <div key={key} style={{ marginBottom: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '24px' }}>
              <span style={{ color: '#aabbcc' }}>{formatScoreLabel(key)}</span>
              <span style={{
                color: value >= 0.8 ? '#44cc44' : value >= 0.6 ? '#ccaa44' : value >= 0.4 ? '#cc8844' : '#cc4444',
                fontWeight: 'bold',
              }}>
                {scoreToGrade(value)} {scoreToPercent(value)}
              </span>
            </div>
            <div style={{
              height: 3,
              background: '#222244',
              borderRadius: 2,
              marginTop: 2,
            }}>
              <div style={{
                height: '100%',
                width: `${value * 100}%`,
                background: value >= 0.8 ? '#44cc44' : value >= 0.6 ? '#ccaa44' : value >= 0.4 ? '#cc8844' : '#cc4444',
                borderRadius: 2,
                transition: 'width 0.5s',
              }} />
            </div>
          </div>
        ))}
        {contradictory.length > 0 && (
          <div style={{ marginTop: 12, fontSize: '20px', color: '#cc4444' }}>
            {contradictory.map((c, i) => <div key={i}>⚠ {c}</div>)}
          </div>
        )}
      </div>
    </div>
  );
}
