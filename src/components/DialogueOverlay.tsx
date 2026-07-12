import { useState, useEffect } from 'react';
import { narrativeSystem, NarrativeEvent } from '../systems/narrativeSystem';
import { useSettingsStore } from '../stores/settingsStore';
import { speak } from '../systems/audioSystem';

export default function DialogueOverlay() {
  const [message, setMessage] = useState('');
  const [visible, setVisible] = useState(false);
  const settings = useSettingsStore();
  const voiceEnabled = settings.voiceEnabled;
  const subtitleEnabled = settings.subtitleEnabled;

  useEffect(() => {
    const sub = narrativeSystem.subscribe((event: NarrativeEvent) => {
      if (event.type === 'broadcast' && event.text) {
        setMessage(event.text);
        setVisible(true);

        if (voiceEnabled) {
          speak(event.text);
        }

        if (event.duration) {
          setTimeout(() => {
            setVisible(false);
          }, event.duration);
        } else {
          setTimeout(() => setVisible(false), 4000);
        }
      }

      if (event.type === 'blackout') {
        setVisible(false);
      }
    });

    return () => sub();
  }, [voiceEnabled]);

  if (!visible || !subtitleEnabled) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '160px',
      left: '50%',
      transform: 'translateX(-50%)',
      maxWidth: '700px',
      width: '90%',
      textAlign: 'center',
      zIndex: 20,
      pointerEvents: 'none',
    }}>
      <div style={{
        background: 'rgba(0, 0, 0, 0.7)',
        border: '1px solid rgba(68, 136, 255, 0.3)',
        borderRadius: 4,
        padding: '12px 24px',
        fontFamily: '"Courier New", monospace',
        fontSize: settings.fontSize === 'large' ? '32px' : settings.fontSize === 'small' ? '24px' : '28px',
        color: '#ccddee',
        lineHeight: 1.5,
        textShadow: '0 1px 2px rgba(0,0,0,0.5)',
      }}>
        {message}
      </div>
    </div>
  );
}
