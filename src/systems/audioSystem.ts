type MusicType = 'ambient_clean' | 'ambient_triumph' | 'ambient_dark' | 'ambient_industrial' | 'silence';
type SfxType = 'ui_confirm' | 'task_complete' | 'rank_up' | 'error' | 'glitch' | 'industrial' | 'glass_break' | 'pickup' | 'place' | 'footstep';

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let sfxGain: GainNode | null = null;

// Techno sequencer state
let technoRunning = false;
let technoTimeout: ReturnType<typeof setTimeout> | null = null;
let technoNodes: AudioNode[] = [];
let currentBpm = 128;
let currentIntensity = 0.5;
let musicGainNode: GainNode | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.7;
    masterGain.connect(audioCtx.destination);
    sfxGain = audioCtx.createGain();
    sfxGain.gain.value = 1.0;
    sfxGain.connect(masterGain);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function createNoise(duration: number, ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * duration);
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

// === TECHNO MUSIC ENGINE ===

function scheduleKick(ctx: AudioContext, time: number, dest: AudioNode): void {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, time);
  osc.frequency.exponentialRampToValueAtTime(40, time + 0.12);
  g.gain.setValueAtTime(0.8 * currentIntensity, time);
  g.gain.exponentialRampToValueAtTime(0.001, time + 0.35);
  osc.connect(g);
  g.connect(dest);
  osc.start(time);
  osc.stop(time + 0.35);
  technoNodes.push(osc, g);
}

function scheduleHihat(ctx: AudioContext, time: number, dest: AudioNode, open = false): void {
  const noise = createNoise(0.08, ctx);
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = open ? 3000 : 6000;
  const g = ctx.createGain();
  g.gain.setValueAtTime(open ? 0.2 * currentIntensity : 0.12 * currentIntensity, time);
  g.gain.exponentialRampToValueAtTime(0.001, time + (open ? 0.15 : 0.05));
  src.connect(filter);
  filter.connect(g);
  g.connect(dest);
  src.start(time);
  src.stop(time + 0.15);
  technoNodes.push(src, filter, g);
}

function scheduleSnare(ctx: AudioContext, time: number, dest: AudioNode): void {
  const noise = createNoise(0.15, ctx);
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 2000;
  filter.Q.value = 0.5;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.5 * currentIntensity, time);
  g.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
  src.connect(filter);
  filter.connect(g);
  g.connect(dest);
  src.start(time);
  src.stop(time + 0.15);

  // Tonal body
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.value = 180;
  const og = ctx.createGain();
  og.gain.setValueAtTime(0.4 * currentIntensity, time);
  og.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
  osc.connect(og);
  og.connect(dest);
  osc.start(time);
  osc.stop(time + 0.1);
  technoNodes.push(src, filter, g, osc, og);
}

function scheduleBassline(ctx: AudioContext, time: number, dest: AudioNode, note: number): void {
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 300 + currentIntensity * 500;
  filter.Q.value = 4;
  osc.frequency.value = note;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.3 * currentIntensity, time);
  g.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
  osc.connect(filter);
  filter.connect(g);
  g.connect(dest);
  osc.start(time);
  osc.stop(time + 0.25);
  technoNodes.push(osc, filter, g);
}

function scheduleSynth(ctx: AudioContext, time: number, dest: AudioNode, note: number, dur: number): void {
  const osc = ctx.createOscillator();
  osc.type = 'square';
  const osc2 = ctx.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.value = note * 1.004;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(400, time);
  filter.frequency.linearRampToValueAtTime(2000 + currentIntensity * 2000, time + dur * 0.3);
  filter.frequency.linearRampToValueAtTime(400, time + dur);
  filter.Q.value = 2;
  osc.frequency.value = note;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, time);
  g.gain.linearRampToValueAtTime(0.08 * currentIntensity, time + 0.05);
  g.gain.exponentialRampToValueAtTime(0.001, time + dur);
  osc.connect(filter);
  osc2.connect(filter);
  filter.connect(g);
  g.connect(dest);
  osc.start(time);
  osc2.start(time);
  osc.stop(time + dur);
  osc2.stop(time + dur);
  technoNodes.push(osc, osc2, filter, g);
}

function scheduleClap(ctx: AudioContext, time: number, dest: AudioNode): void {
  const noise = createNoise(0.2, ctx);
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1500;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.3 * currentIntensity, time);
  g.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
  src.connect(filter);
  filter.connect(g);
  g.connect(dest);
  src.start(time);
  src.stop(time + 0.2);
  technoNodes.push(src, filter, g);
}

function technoLoop(ctx: AudioContext, dest: AudioNode): void {
  if (!technoRunning) return;

  const now = ctx.currentTime;
  const beatDur = 60 / currentBpm;
  const barDur = beatDur * 4;
  const lookAhead = barDur * 2;

  // Clean up old nodes
  technoNodes = technoNodes.filter((n) => {
    try { return (n as unknown as { context: AudioContext }).context !== null; } catch { return false; }
  });

  // Schedule one bar of patterns
  for (let bar = 0; bar < 2; bar++) {
    const barStart = now + bar * barDur;

    for (let beat = 0; beat < 4; beat++) {
      const t = barStart + beat * beatDur;

      // Kick on every beat
      scheduleKick(ctx, t, dest);

      // Hi-hat on offbeats
      scheduleHihat(ctx, t + beatDur * 0.5, dest);
      if (currentIntensity > 0.6) {
        scheduleHihat(ctx, t + beatDur * 0.25, dest);
        scheduleHihat(ctx, t + beatDur * 0.75, dest);
      }

      // Snare on beats 2 and 4
      if (beat === 1 || beat === 3) {
        scheduleSnare(ctx, t, dest);
      }

      // Clap on beat 3 for intensity
      if (beat === 2 && currentIntensity > 0.4) {
        scheduleClap(ctx, t, dest);
      }

      // Open hi-hat every 8 beats
      if ((bar * 4 + beat) % 8 === 0) {
        scheduleHihat(ctx, t, dest, true);
      }

      // Bassline — acid-style pattern
      const bassNotes = [55, 55, 65.4, 55, 73.4, 65.4, 55, 55];
      const note = bassNotes[(bar * 4 + beat) % bassNotes.length];
      scheduleBassline(ctx, t, dest, note);
    }

    // Synth pads on bar boundaries
    const padNotes = [130.8, 146.8, 164.8, 174.6, 196, 220, 261.6, 293.7];
    for (let i = 0; i < 2; i++) {
      const t = barStart + i * barDur * 0.5;
      const noteIdx = Math.floor(Math.random() * padNotes.length);
      scheduleSynth(ctx, t, dest, padNotes[noteIdx], barDur * 0.45);
    }
  }

  // Schedule next loop
  technoTimeout = setTimeout(() => technoLoop(ctx, dest), barDur * 1000 * 0.9);
}

function startTechno(ctx: AudioContext, intensity: number, bpm: number): void {
  stopTechno();

  currentIntensity = intensity;
  currentBpm = bpm;
  technoRunning = true;

  musicGainNode = ctx.createGain();
  musicGainNode.gain.value = 0.12;
  musicGainNode.connect(masterGain || ctx.destination);

  technoLoop(ctx, musicGainNode);
}

function stopTechno(): void {
  technoRunning = false;
  if (technoTimeout) {
    clearTimeout(technoTimeout);
    technoTimeout = null;
  }
  // Fade out
  if (musicGainNode) {
    try {
      const ctx = getAudioContext();
      musicGainNode.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    } catch { /* ok */ }
    setTimeout(() => {
      try { musicGainNode?.disconnect(); } catch { /* ok */ }
      musicGainNode = null;
    }, 400);
  }
  technoNodes.forEach((n) => {
    try { n.disconnect(); } catch { /* ok */ }
  });
  technoNodes = [];
}

// === PUBLIC API ===

export function setMasterVolume(v: number): void {
  if (masterGain) masterGain.gain.value = v;
}

export function setSfxVolume(v: number): void {
  if (sfxGain) sfxGain.gain.value = v;
}

export function playSfx(type: SfxType): void {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    if (!sfxGain) return;

    switch (type) {
      case 'ui_confirm': {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.15, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(g); g.connect(sfxGain);
        osc.start(now); osc.stop(now + 0.2);
        break;
      }
      case 'task_complete': {
        [600, 800, 1000].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine'; osc.frequency.value = freq;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.12, now + i * 0.12);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.3);
          osc.connect(g); g.connect(sfxGain!);
          osc.start(now + i * 0.12); osc.stop(now + i * 0.12 + 0.3);
        });
        break;
      }
      case 'rank_up': {
        [400, 600, 800, 1200].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          osc.type = 'triangle'; osc.frequency.value = freq;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.1, now + i * 0.15);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.4);
          osc.connect(g); g.connect(sfxGain!);
          osc.start(now + i * 0.15); osc.stop(now + i * 0.15 + 0.4);
        });
        break;
      }
      case 'error': {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.linearRampToValueAtTime(80, now + 0.5);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.1, now);
        g.gain.linearRampToValueAtTime(0.001, now + 0.5);
        osc.connect(g); g.connect(sfxGain);
        osc.start(now); osc.stop(now + 0.5);
        break;
      }
      case 'glitch': {
        for (let i = 0; i < 5; i++) {
          const osc = ctx.createOscillator();
          osc.type = 'square'; osc.frequency.value = 100 + Math.random() * 400;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.05, now + i * 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.06);
          osc.connect(g); g.connect(sfxGain!);
          osc.start(now + i * 0.08); osc.stop(now + i * 0.08 + 0.06);
        }
        break;
      }
      case 'industrial': {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth'; osc.frequency.value = 55;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.06, now);
        g.gain.linearRampToValueAtTime(0.04, now + 2);
        osc.connect(g); g.connect(sfxGain);
        osc.start(now); osc.stop(now + 2);
        break;
      }
      case 'glass_break': {
        for (let i = 0; i < 8; i++) {
          const osc = ctx.createOscillator();
          osc.type = 'square'; osc.frequency.value = 800 + Math.random() * 2000;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.08, now + i * 0.02);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
          osc.connect(g); g.connect(sfxGain!);
          osc.start(now + i * 0.02); osc.stop(now + 0.3);
        }
        const lo = ctx.createOscillator();
        lo.type = 'sine'; lo.frequency.value = 60;
        const lg = ctx.createGain();
        lg.gain.setValueAtTime(0.2, now);
        lg.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        lo.connect(lg); lg.connect(sfxGain!);
        lo.start(now); lo.stop(now + 0.5);
        break;
      }
      case 'pickup': {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.exponentialRampToValueAtTime(700, now + 0.15);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.1, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(g); g.connect(sfxGain);
        osc.start(now); osc.stop(now + 0.2);
        break;
      }
      case 'place': {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.2);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.12, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(g); g.connect(sfxGain);
        osc.start(now); osc.stop(now + 0.3);
        break;
      }
      case 'footstep': {
        const osc = ctx.createOscillator();
        osc.type = 'sine'; osc.frequency.value = 150;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.03, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(g); g.connect(sfxGain);
        osc.start(now); osc.stop(now + 0.08);
        break;
      }
    }
  } catch {
    // Silently fail
  }
}

export function playMusic(type: MusicType): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  stopTechno();

  if (type === 'silence') return;

  switch (type) {
    case 'ambient_clean':
      startTechno(ctx, 0.45, 126);
      break;
    case 'ambient_triumph':
      startTechno(ctx, 0.75, 134);
      break;
    case 'ambient_dark':
      startTechno(ctx, 0.35, 118);
      break;
    case 'ambient_industrial':
      startTechno(ctx, 0.5, 122);
      break;
  }
}

export function speak(text: string): void {
  if (!window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-CN';
    utter.rate = 0.9;
    utter.pitch = 1.0;
    utter.volume = 0.8;
    window.speechSynthesis.speak(utter);
  } catch {
    // Silently fail
  }
}

export function stopAllAudio(): void {
  stopTechno();
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}
