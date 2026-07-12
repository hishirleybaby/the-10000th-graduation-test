import { useGameStore } from '../stores/gameStore';
import { CHAPTER_NAMES } from '../types/game';
import { getTask } from '../data/tasks';

export default function TaskHUD() {
  const chapter = useGameStore((s) => s.currentChapter);
  const taskId = useGameStore((s) => s.currentTaskId);
  const counter = useGameStore((s) => s.counter);
  const rankDisplay = useGameStore((s) => s.rankDisplay);
  const task = taskId ? getTask(taskId) : null;
  const abilities = useGameStore((s) => s.playerAbilities);

  if (!taskId || !task) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0,
      pointerEvents: 'none', zIndex: 10,
    }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        padding: '20px 32px',
        fontFamily: '"Courier New", monospace',
        fontSize: '26px', color: '#ccddee',
        textShadow: '0 2px 6px rgba(0,0,0,0.8)',
      }}>
        <div>
          <div style={{ color: '#8899aa', fontSize: '22px', marginBottom: 4 }}>
            {CHAPTER_NAMES[chapter] || chapter}
          </div>
          <div style={{ fontSize: '30px', fontWeight: 'bold', color: '#ffffff' }}>
            {task.title}
          </div>
          <div style={{ fontSize: '24px', color: '#aabbcc', marginTop: 4 }}>
            {task.description}
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#ffcc44', marginBottom: 4 }}>
            {counter.toLocaleString()} / 10,000
          </div>
          <div style={{ fontSize: '24px', color: '#aabbcc' }}>
            排名: {rankDisplay}
          </div>
          {abilities.sprintUnlocked && (
            <div style={{ fontSize: '20px', color: '#88aa88', marginTop: 8 }}>
              冲刺已解锁 [Shift]
            </div>
          )}
        </div>
      </div>

      <div style={{
        position: 'fixed', bottom: '100px', width: '100%',
        textAlign: 'center', pointerEvents: 'none',
      }}>
        <span id="interaction-prompt" style={{
          fontFamily: '"Courier New", monospace',
          fontSize: '26px', color: '#ffffff',
          background: 'rgba(0,0,0,0.5)',
          padding: '8px 24px', borderRadius: 4,
        }} />
      </div>
    </div>
  );
}
