import { useState, useEffect, useMemo } from 'react';
import { narrativeSystem } from '../systems/narrativeSystem';

interface Paper {
  id: number;
  x: number;
  delay: number;
  duration: number;
  rotation: number;
  size: number;
}

export default function ConfettiOverlay() {
  const [active, setActive] = useState(false);
  const [text, setText] = useState('');

  const papers = useMemo<Paper[]>(() =>
    Array.from({ length: 50 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 2,
      duration: 2 + Math.random() * 3,
      rotation: Math.random() * 360,
      size: 8 + Math.random() * 16,
    })),
  []);

  useEffect(() => {
    const sub = narrativeSystem.subscribe((event) => {
      if (event.type === 'celebration') {
        setActive(true);
        setText((event.data as { text?: string })?.text || '');
        setTimeout(() => setActive(false), 6000);
      }
    });
    return () => sub();
  }, []);

  if (!active) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
      pointerEvents: 'none', zIndex: 45, overflow: 'hidden',
    }}>
      {/* Central text */}
      {text && (
        <div style={{
          position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%, -50%)',
          fontFamily: '"Courier New", monospace', fontSize: '48px', fontWeight: 'bold',
          color: '#ffffff', textShadow: '0 0 20px rgba(255,255,100,0.8)',
          animation: 'confettiTextPulse 1.5s ease-in-out infinite',
          textAlign: 'center',
        }}>
          {text}
        </div>
      )}

      {/* Falling papers */}
      {papers.map((p) => (
        <div key={p.id} style={{
          position: 'absolute',
          left: `${p.x}%`,
          top: '-20px',
          width: `${p.size}px`,
          height: `${p.size * 1.3}px`,
          background: 'rgba(255, 255, 255, 0.9)',
          borderRadius: '1px',
          animation: `confettiFall ${p.duration}s ${p.delay}s linear forwards`,
          transform: `rotate(${p.rotation}deg)`,
        }} />
      ))}

      <style>{`
        @keyframes confettiFall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          80% { opacity: 0.8; }
          100% { transform: translateY(105vh) rotate(720deg); opacity: 0; }
        }
        @keyframes confettiTextPulse {
          0%, 100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 0.8; transform: translate(-50%, -50%) scale(1.05); }
        }
      `}</style>
    </div>
  );
}
