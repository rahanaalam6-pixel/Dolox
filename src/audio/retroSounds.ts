/**
 * Procedural Web Audio API sound generator for classic ROBLOX audio effects.
 * Zero external mp3 dependencies - 100% synthesized authentic retro sounds.
 */

let audioCtx: AudioContext | null = null;
let masterGainNode: GainNode | null = null;
let masterVolume = 0.8;
let audioMuted = false;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function getMasterOutput(ctx: AudioContext): AudioNode {
  if (!masterGainNode || masterGainNode.context !== ctx) {
    masterGainNode = ctx.createGain();
    masterGainNode.gain.value = audioMuted ? 0 : masterVolume;
    masterGainNode.connect(ctx.destination);
  }
  return masterGainNode;
}

export function setMasterVolume(vol01: number) {
  masterVolume = Math.max(0, Math.min(1, vol01));
  if (masterGainNode) {
    masterGainNode.gain.value = audioMuted ? 0 : masterVolume;
  }
}

export function getMasterVolume(): number {
  return masterVolume;
}

export function setAudioMuted(muted: boolean) {
  audioMuted = muted;
  if (masterGainNode) {
    masterGainNode.gain.value = audioMuted ? 0 : masterVolume;
  }
}

export function isAudioMuted(): boolean {
  return audioMuted;
}

/**
 * The legendary DOLOX / Classic "OOF" death sound!
 * Layered dual-formant vocal glide ("uuhh-OOFF").
 */
export function playOofSound(volume: number = 1.0) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const vol = Math.max(0.1, Math.min(1.0, volume));

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(310, now);
    osc.frequency.exponentialRampToValueAtTime(255, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(142, now + 0.34);

    // Primary vocal formant (F1)
    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(520, now);
    f1.frequency.exponentialRampToValueAtTime(280, now + 0.32);
    f1.Q.setValueAtTime(3.2, now);

    // Secondary chest/vowel formant (F2)
    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(1050, now);
    f2.frequency.exponentialRampToValueAtTime(620, now + 0.30);
    f2.Q.setValueAtTime(4.0, now);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.55 * vol, now + 0.025);
    masterGain.gain.setValueAtTime(0.48 * vol, now + 0.12);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    const f2Gain = ctx.createGain();
    f2Gain.gain.setValueAtTime(0.45, now);

    osc.connect(f1);
    osc.connect(f2);
    f1.connect(masterGain);
    f2.connect(f2Gain);
    f2Gain.connect(masterGain);
    masterGain.connect(getMasterOutput(ctx));

    osc.start(now);
    osc.stop(now + 0.4);
  } catch {
    // Audio context may be blocked before user gesture
  }
}

/**
 * Classic 2006-2015 Jump Sound (iconic airy swoosh + springy pop)
 */
export function playJumpSound(year: number = 2007) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    if (year >= 2006) {
      // Classic 2006-2015 swoosh air burst
      const dur = 0.16;
      const bufferSize = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(1.8, now);
      filter.frequency.setValueAtTime(year >= 2014 ? 480 : 380, now);
      filter.frequency.exponentialRampToValueAtTime(year >= 2014 ? 1900 : 1500, now + 0.13);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.01, now);
      noiseGain.gain.linearRampToValueAtTime(0.24, now + 0.02);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(getMasterOutput(ctx));
      noise.start(now);

      // Subtle rising boing/pop undertone
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = year >= 2014 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(year >= 2014 ? 230 : 195, now);
      osc.frequency.exponentialRampToValueAtTime(year >= 2014 ? 540 : 470, now + 0.14);

      oscGain.gain.setValueAtTime(0.14, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.connect(oscGain);
      oscGain.connect(getMasterOutput(ctx));
      osc.start(now);
      osc.stop(now + 0.16);
      return;
    }

    // 2004-2005 DynaBlocks early spring chirp
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(getMasterOutput(ctx));

    osc.start(now);
    osc.stop(now + 0.17);
  } catch {
    // Ignore
  }
}

/**
 * Classic 2006-2015 Plastic Stud Footstep ("bfsl-minifigfoots" / plastic walk tap)
 */
export function playWalkStepSound(year: number = 2007, stepIndex: number = 0) {
  if (year < 2006) return;
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const pitchAlt = stepIndex % 2 === 0 ? 1.0 : 1.09;

    // 1. Short crisp plastic tap transient
    const dur = 0.045;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.6, now);
    filter.frequency.setValueAtTime((year >= 2014 ? 1150 : 1450) * pitchAlt, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.16, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(getMasterOutput(ctx));
    noise.start(now);

    // 2. Tight plastic heel thud
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime((year >= 2014 ? 135 : 165) * pitchAlt, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.045);

    oscGain.gain.setValueAtTime(0.13, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(oscGain);
    oscGain.connect(getMasterOutput(ctx));
    osc.start(now);
    osc.stop(now + 0.055);
  } catch {
    // Ignore
  }
}

/**
 * Classic 2006-2015 Landing Footstep Thud
 */
export function playLandSound(year: number = 2007) {
  if (year < 2006) return;
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.075);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(getMasterOutput(ctx));
    osc.start(now);
    osc.stop(now + 0.085);
  } catch {
    // Ignore
  }
}

/**
 * Classic Sword Slash
 */
export function playSwordSlashSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // White noise swoosh
    const bufferSize = ctx.sampleRate * 0.15;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.08);
    filter.frequency.exponentialRampToValueAtTime(600, now + 0.15);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(getMasterOutput(ctx));

    noise.start(now);
  } catch {
    // Ignore
  }
}

/**
 * Classic Sword Hit/Clang
 */
export function playSwordHitSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.2);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(getMasterOutput(ctx));

    osc.start(now);
    osc.stop(now + 0.22);
  } catch {
    // Ignore
  }
}

/**
 * Rocket Launcher Fire
 */
export function playRocketFireSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.3);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    osc.connect(gain);
    gain.connect(getMasterOutput(ctx));

    osc.start(now);
    osc.stop(now + 0.35);
  } catch {
    // Ignore
  }
}

/**
 * Classic Explosion Sound (Rocket impact / Timebomb)
 */
export function playExplosionSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const bufferSize = ctx.sampleRate * 0.7;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(500, now);
    filter.frequency.exponentialRampToValueAtTime(80, now + 0.6);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(getMasterOutput(ctx));

    noise.start(now);
  } catch {
    // Ignore
  }
}

/**
 * Classic Superball Bounce (elastic ping)
 */
export function playSuperballBounceSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.12);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(gain);
    gain.connect(getMasterOutput(ctx));

    osc.start(now);
    osc.stop(now + 0.13);
  } catch {
    // Ignore
  }
}

/**
 * Classic Block Place / Snap "Click"
 */
export function playBlockSnapSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(450, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.05);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(getMasterOutput(ctx));

    osc.start(now);
    osc.stop(now + 0.06);
  } catch {
    // Ignore
  }
}

/**
 * Classic Block Delete / Remove "Pop"
 */
export function playBlockDeleteSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(250, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.06);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    osc.connect(gain);
    gain.connect(getMasterOutput(ctx));

    osc.start(now);
    osc.stop(now + 0.07);
  } catch {
    // Ignore
  }
}

/**
 * Tool Equip / Select Click
 */
export function playToolEquipSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(880, now);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(getMasterOutput(ctx));

    osc.start(now);
    osc.stop(now + 0.04);
  } catch {
    // Ignore
  }
}

/**
 * Windows XP-inspired warm electric-piano startup chord
 */
export function playXpStartupSound(volume: number = 0.8) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const vol = Math.max(0.05, Math.min(1.0, volume));

    const notes: { freq: number; start: number; dur: number }[] = [
      { freq: 311.13, start: 0.0, dur: 0.45 },   // Eb4
      { freq: 233.08, start: 0.18, dur: 0.35 },  // Bb3
      { freq: 466.16, start: 0.34, dur: 0.55 },  // Bb4
      { freq: 622.25, start: 0.52, dur: 0.85 },  // Eb5
      { freq: 466.16, start: 0.72, dur: 0.95 }   // Bb4
    ];

    notes.forEach(n => {
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc2.type = 'triangle';
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      osc2.frequency.setValueAtTime(n.freq * 2, now + n.start);

      gain.gain.setValueAtTime(0.001, now + n.start);
      gain.gain.linearRampToValueAtTime(0.16 * vol, now + n.start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);

      const hGain = ctx.createGain();
      hGain.gain.setValueAtTime(0.18, now + n.start);

      osc.connect(gain);
      osc2.connect(hGain);
      hGain.connect(gain);
      gain.connect(getMasterOutput(ctx));

      osc.start(now + n.start);
      osc2.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.05);
      osc2.stop(now + n.start + n.dur + 0.05);
    });
  } catch {
    // Ignore
  }
}

export function playXpDingSound(volume: number = 0.8) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.5, now);
    gain.gain.setValueAtTime(0.18 * volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain);
    gain.connect(getMasterOutput(ctx));
    osc.start(now);
    osc.stop(now + 0.48);
  } catch {
    // Ignore
  }
}

export function playXpErrorSound(volume: number = 0.8) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    [320, 240].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.02);
      gain.gain.setValueAtTime(0.16 * volume, now + idx * 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(getMasterOutput(ctx));
      osc.start(now + idx * 0.02);
      osc.stop(now + 0.26);
    });
  } catch {
    // Ignore
  }
}

/**
 * Windows 7-inspired shimmering crystal-bell startup chord
 */
export function playWin7StartupSound(volume: number = 0.8) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const vol = Math.max(0.05, Math.min(1.0, volume));

    const notes: { freq: number; start: number; dur: number }[] = [
      { freq: 493.88, start: 0.0, dur: 0.55 },  // B4
      { freq: 659.25, start: 0.14, dur: 0.65 }, // E5
      { freq: 739.99, start: 0.28, dur: 0.75 }, // F#5
      { freq: 987.77, start: 0.44, dur: 1.05 }  // B5
    ];

    notes.forEach(n => {
      const osc = ctx.createOscillator();
      const chime = ctx.createOscillator();
      const gain = ctx.createGain();
      const chimeGain = ctx.createGain();

      osc.type = 'sine';
      chime.type = 'triangle';
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      chime.frequency.setValueAtTime(n.freq * 2, now + n.start);

      gain.gain.setValueAtTime(0.001, now + n.start);
      gain.gain.linearRampToValueAtTime(0.15 * vol, now + n.start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);

      chimeGain.gain.setValueAtTime(0.16, now + n.start);

      osc.connect(gain);
      chime.connect(chimeGain);
      chimeGain.connect(gain);
      gain.connect(getMasterOutput(ctx));

      osc.start(now + n.start);
      chime.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.05);
      chime.stop(now + n.start + n.dur + 0.05);
    });
  } catch {
    // Ignore
  }
}

/**
 * Windows 10-inspired crisp modern chime & notification sounds
 */
export function playWin10StartupSound(volume: number = 0.8) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const vol = Math.max(0.05, Math.min(1.0, volume));

    const notes: { freq: number; start: number; dur: number }[] = [
      { freq: 392.0, start: 0.0, dur: 0.45 },  // G4
      { freq: 493.88, start: 0.1, dur: 0.5 },  // B4
      { freq: 587.33, start: 0.2, dur: 0.65 }, // D5
      { freq: 783.99, start: 0.34, dur: 0.9 }  // G5
    ];

    notes.forEach(n => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.start);

      gain.gain.setValueAtTime(0.001, now + n.start);
      gain.gain.linearRampToValueAtTime(0.14 * vol, now + n.start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);

      osc.connect(gain);
      gain.connect(getMasterOutput(ctx));
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.04);
    });
  } catch {
    // Ignore
  }
}

export function playWin10NotificationSound(volume: number = 0.8) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const vol = Math.max(0.05, Math.min(1.0, volume));

    [587.33, 880.0].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.001, now + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.12 * vol, now + i * 0.08 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.28);
      osc.connect(gain);
      gain.connect(getMasterOutput(ctx));
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.32);
    });
  } catch {
    // Ignore
  }
}



