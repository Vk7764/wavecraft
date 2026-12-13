import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Play,
  Square,
  Pause,
  Volume2,
  VolumeX,
  Code2,
  Sliders,
  Radio,
  Sparkles,
  Trash2,
  Shuffle,
  Copy,
  Check,
  X,
  Activity,
  Disc3,
  Headphones,
  Waves,
  SkipBack,
  SkipForward,
  Mic,
  Music,
  Sun,
  Moon,
  Zap
} from 'lucide-react';

// ============================================================================
// STORAGE KEYS & CONSTANTS
// ============================================================================

const STORAGE_KEYS = {
  THEME: 'wavecraft_studio_theme_v1',
  BPM: 'wavecraft_studio_bpm_v1',
  WAVEFORM: 'wavecraft_studio_waveform_v1',
  PATTERN: 'wavecraft_studio_pattern_v1',
  PLAYER_CONFIG: 'wavecraft_studio_player_v1',
  VOLUME: 'wavecraft_studio_volume_v1'
};

const STEPS_COUNT = 16;

const TRACK_DEFINITIONS = [
  {
    id: 'bell',
    name: 'Lead Bell',
    subtitle: 'C Minor Pentatonic',
    accentDark: 'bg-cyan-400 border-cyan-300 shadow-cyan-500/40',
    accentLight: 'bg-sky-600 border-sky-700 shadow-sky-600/30',
    badgeColor: 'text-cyan-400'
  },
  {
    id: 'pad',
    name: 'Chord Pad',
    subtitle: 'Warm Poly Synth',
    accentDark: 'bg-violet-400 border-violet-300 shadow-violet-500/40',
    accentLight: 'bg-violet-600 border-violet-700 shadow-violet-600/30',
    badgeColor: 'text-violet-400'
  },
  {
    id: 'bass',
    name: 'Sub Bass',
    subtitle: 'Analog Low-End',
    accentDark: 'bg-emerald-400 border-emerald-300 shadow-emerald-500/40',
    accentLight: 'bg-emerald-600 border-emerald-700 shadow-emerald-600/30',
    badgeColor: 'text-emerald-400'
  },
  {
    id: 'hat',
    name: 'Crisp Hi-Hat',
    subtitle: 'Filtered Noise',
    accentDark: 'bg-amber-400 border-amber-300 shadow-amber-500/40',
    accentLight: 'bg-amber-500 border-amber-600 shadow-amber-500/30',
    badgeColor: 'text-amber-400'
  },
  {
    id: 'kick',
    name: 'Punchy Kick',
    subtitle: 'Sub Pitch Envelope',
    accentDark: 'bg-rose-400 border-rose-300 shadow-rose-500/40',
    accentLight: 'bg-rose-600 border-rose-700 shadow-rose-600/30',
    badgeColor: 'text-rose-400'
  }
];

// Musical pitch table across the 16 steps (C minor 9 / pentatonic palette)
const BELL_FREQS = [
  523.25, 622.25, 783.99, 932.33,
  783.99, 698.46, 622.25, 587.33,
  523.25, 622.25, 783.99, 1046.50,
  932.33, 783.99, 698.46, 587.33
];

const BASS_FREQS = [
  65.41, 65.41, 77.78, 65.41,
  87.31, 87.31, 77.78, 87.31,
  98.00, 98.00, 87.31, 77.78,
  65.41, 77.78, 98.00, 58.27
];

const CHORD_VOICINGS = [
  [261.63, 311.13, 392.00, 466.16], // Cm7
  [349.23, 415.30, 523.25, 622.25], // Fm7
  [392.00, 466.16, 587.33, 698.46], // Gm7
  [311.13, 392.00, 466.16, 587.33]  // Ebmaj7
];

// 3 One-Click Pattern Presets
const PATTERN_PRESETS = {
  'midnight-lofi': {
    id: 'midnight-lofi',
    name: 'Midnight Lo-Fi',
    bpm: 86,
    waveform: 'sine',
    grid: {
      bell: [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0],
      pad:  [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
      bass: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
      hat:  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0],
      kick: [1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0]
    }
  },
  'cyber-pulse': {
    id: 'cyber-pulse',
    name: 'Cyber Pulse',
    bpm: 122,
    waveform: 'sawtooth',
    grid: {
      bell: [1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1],
      pad:  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
      bass: [1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1],
      hat:  [0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1],
      kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]
    }
  },
  'minimal-tech': {
    id: 'minimal-tech',
    name: 'Minimal Tech',
    bpm: 128,
    waveform: 'triangle',
    grid: {
      bell: [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
      pad:  [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      bass: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0],
      hat:  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1],
      kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0]
    }
  }
};

// ============================================================================
// 3 STUDIO THEMES
// ============================================================================

const STUDIO_THEMES = {
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian Vinyl Dark',
    isLight: false,
    appBg: 'bg-[#080A0F] text-slate-100',
    headerBg: 'bg-[#0D1018]/95 border-slate-800/80',
    panelBg: 'bg-[#0E121B] border-slate-800/90',
    subPanelBg: 'bg-[#131824] border-slate-800',
    canvasBg: '#06080D',
    canvasGrid: 'rgba(148, 163, 184, 0.08)',
    primaryGrad: 'from-cyan-500 to-emerald-500',
    primarySolid: 'bg-cyan-600 hover:bg-cyan-500 text-white',
    waveColors: ['#22D3EE', '#34D399', '#818CF8'],
    mutedBtn: 'bg-slate-800/90 hover:bg-slate-700 text-slate-200 border-slate-700/80',
    inputBg: 'bg-[#121722] border-slate-700/80 text-slate-100 focus:border-cyan-400',
    badgeAccent: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    padOffEven: 'bg-[#151B28] border-slate-800 hover:border-slate-600',
    padOffOdd: 'bg-[#111622] border-slate-800/80 hover:border-slate-600'
  },
  synthwave: {
    id: 'synthwave',
    label: 'Neon Synthwave',
    isLight: false,
    appBg: 'bg-[#0B0618] text-fuchsia-50',
    headerBg: 'bg-[#120926]/95 border-fuchsia-900/60',
    panelBg: 'bg-[#140A2B] border-fuchsia-900/60',
    subPanelBg: 'bg-[#1B0E38] border-fuchsia-800/50',
    canvasBg: '#080412',
    canvasGrid: 'rgba(232, 121, 249, 0.1)',
    primaryGrad: 'from-fuchsia-500 via-pink-500 to-cyan-400',
    primarySolid: 'bg-fuchsia-600 hover:bg-fuchsia-500 text-white',
    waveColors: ['#F472B6', '#22D3EE', '#FBBF24'],
    mutedBtn: 'bg-fuchsia-950/80 hover:bg-fuchsia-900/70 text-fuchsia-100 border-fuchsia-800/60',
    inputBg: 'bg-[#1A0D36] border-fuchsia-800/60 text-fuchsia-50 focus:border-pink-400',
    badgeAccent: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/35',
    padOffEven: 'bg-[#1E103D] border-fuchsia-900/60 hover:border-fuchsia-500/60',
    padOffOdd: 'bg-[#170C30] border-fuchsia-900/40 hover:border-fuchsia-500/60'
  },
  analog: {
    id: 'analog',
    label: 'Warm Analog Cream',
    isLight: true,
    appBg: 'bg-[#F4EFE6] text-stone-900',
    headerBg: 'bg-[#FAF7F2]/95 border-stone-300/90',
    panelBg: 'bg-[#FAF7F2] border-stone-300/90 shadow-sm',
    subPanelBg: 'bg-[#EFE9DD] border-stone-300/80',
    canvasBg: '#1C1917',
    canvasGrid: 'rgba(245, 158, 11, 0.12)',
    primaryGrad: 'from-orange-600 to-amber-500',
    primarySolid: 'bg-orange-600 hover:bg-orange-500 text-white',
    waveColors: ['#FB923C', '#FBBF24', '#34D399'],
    mutedBtn: 'bg-[#EAE3D5] hover:bg-[#DFD6C5] text-stone-800 border-stone-300',
    inputBg: 'bg-white border-stone-300 text-stone-900 focus:border-orange-600',
    badgeAccent: 'bg-orange-500/15 text-orange-800 border-orange-400/40',
    padOffEven: 'bg-[#EAE3D5] border-stone-300 hover:border-stone-500',
    padOffOdd: 'bg-[#E2DACB] border-stone-300/80 hover:border-stone-500'
  }
};

// ============================================================================
// EMBEDDABLE PLAYER ACCENT SWATCHES & DEMO WAVEFORM BARS
// ============================================================================

const PLAYER_SWATCHES = [
  { id: 'indigo', label: 'Indigo', hex: '#6366F1', bgClass: 'bg-indigo-500', textClass: 'text-indigo-400', barActive: '#6366F1' },
  { id: 'emerald', label: 'Emerald', hex: '#10B981', bgClass: 'bg-emerald-500', textClass: 'text-emerald-400', barActive: '#10B981' },
  { id: 'rose', label: 'Rose', hex: '#F43F5E', bgClass: 'bg-rose-500', textClass: 'text-rose-400', barActive: '#F43F5E' },
  { id: 'amber', label: 'Amber', hex: '#F59E0B', bgClass: 'bg-amber-500', textClass: 'text-amber-400', barActive: '#F59E0B' },
  { id: 'cyan', label: 'Cyan', hex: '#06B6D4', bgClass: 'bg-cyan-500', textClass: 'text-cyan-400', barActive: '#06B6D4' }
];

const DEMO_WAVEFORM_PEAKS = [
  24, 38, 52, 44, 68, 84, 72, 48, 36, 62, 90, 76,
  58, 42, 66, 88, 95, 74, 54, 40, 60, 82, 70, 50,
  34, 56, 78, 92, 68, 46, 64, 86, 74, 52, 38, 60,
  84, 72, 56, 44, 68, 80, 62, 46, 36, 50, 40, 28
];

const AMBIENT_CHANNEL_DEFS = [
  {
    id: 'drone',
    name: 'Deep Space Drone',
    description: 'Warm detuned sub-harmonic fifths',
    color: '#22D3EE',
    defaultLevel: 45
  },
  {
    id: 'rain',
    name: 'Warm Rain Static',
    description: 'Low-pass filtered pink noise texture',
    color: '#34D399',
    defaultLevel: 35
  },
  {
    id: 'binaural',
    name: 'Cosmic Binaural Pulse',
    description: '432Hz + 436Hz theta harmonic shimmer',
    color: '#A78BFA',
    defaultLevel: 30
  },
  {
    id: 'crackle',
    name: 'Soft Lo-Fi Crackle',
    description: 'Analog vinyl dust & warm tape floor',
    color: '#FBBF24',
    defaultLevel: 25
  }
];

// ============================================================================
// SAFE LOCALSTORAGE HELPER
// ============================================================================

function loadSaved(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function formatSeconds(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

// ============================================================================
// PROCEDURAL WEB AUDIO ENGINE (SYNTH + ANALYSER + AMBIENT SOUNDSCAPE)
// ============================================================================

class WaveCraftAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.compressor = null;
    this.analyser = null;
    this.noiseBuffer = null;
    this.crackleBuffer = null;
    this.ambientNodes = {};
  }

  init(initialVolume = 0.78) {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = initialVolume;

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.005;
      this.compressor.release.value = 0.18;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyser.smoothingTimeConstant = 0.82;

      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this._buildNoiseBuffers();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  _buildNoiseBuffers() {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;

    // 2-second pink-ish warm noise buffer for hi-hats & rain
    const length = sampleRate * 2;
    const pinkBuf = this.ctx.createBuffer(1, length, sampleRate);
    const out = pinkBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }
    this.noiseBuffer = pinkBuf;

    // 3-second sparse vinyl crackle impulse buffer
    const crackleLen = sampleRate * 3;
    const crackleBuf = this.ctx.createBuffer(1, crackleLen, sampleRate);
    const cData = crackleBuf.getChannelData(0);
    for (let i = 0; i < crackleLen; i++) {
      const r = Math.random();
      if (r > 0.9986) {
        cData[i] = (Math.random() * 2 - 1) * (0.45 + Math.random() * 0.55);
      } else {
        cData[i] = (Math.random() * 2 - 1) * 0.004;
      }
    }
    this.crackleBuffer = crackleBuf;
  }

  setMasterVolume(val) {
    if (!this.ctx || !this.masterGain) return;
    const clamped = Math.max(0, Math.min(1, val));
    this.masterGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.02);
  }

  triggerStep(trackId, stepIndex, waveform = 'sine', timeOverride = null) {
    const ctx = this.init();
    if (!ctx || !this.masterGain) return 0;

    const t = timeOverride ?? ctx.currentTime;

    if (trackId === 'kick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(148, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.11);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.68, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.3);
      return 65;
    }

    if (trackId === 'hat') {
      if (!this.noiseBuffer) return 0;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(6800, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.28, t + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);

      src.connect(hp);
      hp.connect(gain);
      gain.connect(this.masterGain);
      src.start(t, Math.random() * 1.2, 0.09);
      return 7400;
    }

    if (trackId === 'bass') {
      const freq = BASS_FREQS[stepIndex % BASS_FREQS.length];
      const osc = ctx.createOscillator();
      const subOsc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = waveform === 'sawtooth' ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(freq, t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(freq * 4.2, t);
      filter.frequency.exponentialRampToValueAtTime(freq * 1.6, t + 0.22);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.38, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);

      osc.connect(filter);
      subOsc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      subOsc.start(t);
      osc.stop(t + 0.28);
      subOsc.stop(t + 0.28);
      return freq;
    }

    if (trackId === 'pad') {
      const chord = CHORD_VOICINGS[Math.floor(stepIndex / 4) % CHORD_VOICINGS.length];
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1150, t);
      filter.frequency.linearRampToValueAtTime(1750, t + 0.25);
      filter.frequency.exponentialRampToValueAtTime(720, t + 0.65);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.68);

      filter.connect(gain);
      gain.connect(this.masterGain);

      chord.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = waveform;
        osc.frequency.setValueAtTime(f, t);
        osc.detune.setValueAtTime((idx - 1.5) * 6, t);
        osc.connect(filter);
        osc.start(t);
        osc.stop(t + 0.7);
      });

      return chord[0];
    }

    if (trackId === 'bell') {
      const freq = BELL_FREQS[stepIndex % BELL_FREQS.length];
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = waveform;
      osc.frequency.setValueAtTime(freq, t);

      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, t);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.value = 0.16;

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(waveform === 'sawtooth' ? 2400 : 3800, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.24, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);

      osc.connect(filter);
      overtone.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      overtone.start(t);
      osc.stop(t + 0.36);
      overtone.stop(t + 0.36);
      return freq;
    }

    return 0;
  }

  // Trigger a gentle ambient chord pulse for the Tab 2 Embeddable Audio Player preview
  triggerPlayerDemoPulse(step) {
    const ctx = this.init();
    if (!ctx || !this.masterGain) return;
    const notes = [261.63, 329.63, 392.00, 493.88, 392.00, 329.63, 293.66, 392.00];
    const freq = notes[step % notes.length];
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    sub.type = 'triangle';
    sub.frequency.setValueAtTime(freq * 0.5, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    sub.start(t);
    osc.stop(t + 0.48);
    sub.stop(t + 0.48);
  }

  // Synchronize the 4 procedural Ambient Soundscape channels
  syncAmbientChannels(channelsState, isActive) {
    if (!isActive) {
      this.stopAllAmbient();
      return;
    }

    const ctx = this.init();
    if (!ctx || !this.masterGain) return;

    AMBIENT_CHANNEL_DEFS.forEach((def) => {
      const ch = channelsState[def.id];
      const targetGain = ch && !ch.muted ? (ch.level / 100) * 0.24 : 0;

      if (targetGain <= 0.001) {
        if (this.ambientNodes[def.id]) {
          this.ambientNodes[def.id].gain.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
        }
        return;
      }

      if (!this.ambientNodes[def.id]) {
        const chGain = ctx.createGain();
        chGain.gain.setValueAtTime(0.001, ctx.currentTime);
        chGain.connect(this.masterGain);

        const stopFns = [];

        if (def.id === 'drone') {
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          osc1.type = 'sawtooth';
          osc1.frequency.value = 65.41; // C2
          osc2.type = 'triangle';
          osc2.frequency.value = 98.0; // G2
          osc2.detune.value = 5;

          filter.type = 'lowpass';
          filter.frequency.value = 260;

          osc1.connect(filter);
          osc2.connect(filter);
          filter.connect(chGain);
          osc1.start();
          osc2.start();
          stopFns.push(() => {
            try { osc1.stop(); osc2.stop(); } catch {}
          });
        } else if (def.id === 'rain' && this.noiseBuffer) {
          const src = ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          src.loop = true;

          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = 1400;

          src.connect(lp);
          lp.connect(chGain);
          src.start();
          stopFns.push(() => {
            try { src.stop(); } catch {}
          });
        } else if (def.id === 'binaural') {
          const left = ctx.createOscillator();
          const right = ctx.createOscillator();
          left.type = 'sine';
          right.type = 'sine';
          left.frequency.value = 216;
          right.frequency.value = 220; // 4 Hz warm theta pulse

          left.connect(chGain);
          right.connect(chGain);
          left.start();
          right.start();
          stopFns.push(() => {
            try { left.stop(); right.stop(); } catch {}
          });
        } else if (def.id === 'crackle' && this.crackleBuffer) {
          const src = ctx.createBufferSource();
          src.buffer = this.crackleBuffer;
          src.loop = true;

          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 2200;
          bp.Q.value = 1.2;

          src.connect(bp);
          bp.connect(chGain);
          src.start();
          stopFns.push(() => {
            try { src.stop(); } catch {}
          });
        }

        this.ambientNodes[def.id] = { gain: chGain, stopFns };
      }

      this.ambientNodes[def.id].gain.gain.setTargetAtTime(
        targetGain,
        ctx.currentTime,
        0.08
      );
    });
  }

  stopAllAmbient() {
    Object.keys(this.ambientNodes).forEach((key) => {
      const node = this.ambientNodes[key];
      if (node) {
        node.stopFns.forEach((fn) => fn());
      }
      delete this.ambientNodes[key];
    });
  }
}

const audioEngine = new WaveCraftAudioEngine();

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Persistent Studio State
  const [themeId, setThemeId] = useState(() =>
    loadSaved(STORAGE_KEYS.THEME, 'obsidian')
  );
  const [activeTab, setActiveTab] = useState('sequencer'); // 'sequencer' | 'player' | 'ambient'
  const [masterVolume, setMasterVolume] = useState(() =>
    loadSaved(STORAGE_KEYS.VOLUME, 80)
  );

  // Tab 1: Sequencer & Visualizer State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [bpm, setBpm] = useState(() => loadSaved(STORAGE_KEYS.BPM, 86));
  const [waveform, setWaveform] = useState(() =>
    loadSaved(STORAGE_KEYS.WAVEFORM, 'sine')
  );
  const [activePresetId, setActivePresetId] = useState('midnight-lofi');
  const [pattern, setPattern] = useState(() =>
    loadSaved(STORAGE_KEYS.PATTERN, PATTERN_PRESETS['midnight-lofi'].grid)
  );
  const [visualizerMode, setVisualizerMode] = useState('bars'); // 'bars' | 'radial' | 'oscilloscope'
  const [liveTelemetry, setLiveTelemetry] = useState({
    peakDb: -48.0,
    activeFreq: 0
  });

  // Tab 2: Embeddable Audio & AI Voice Player Builder State
  const [playerConfig, setPlayerConfig] = useState(() =>
    loadSaved(STORAGE_KEYS.PLAYER_CONFIG, {
      title: 'Episode 42 • Designing Tactile AI Interfaces',
      creator: 'WaveCraft AI Audio • Studio Feed',
      swatchId: 'indigo',
      layout: 'rich', // 'compact' | 'rich'
      speed: '1.0x'
    })
  );
  const [demoPlayerPlaying, setDemoPlayerPlaying] = useState(false);
  const [demoProgress, setDemoProgress] = useState(0.28); // 0..1 of 225s (03:45)

  // Tab 3: Ambient Soundscape Mixer State
  const [ambientActive, setAmbientActive] = useState(false);
  const [ambientChannels, setAmbientChannels] = useState(() => {
    const initial = {};
    AMBIENT_CHANNEL_DEFS.forEach((d) => {
      initial[d.id] = { level: d.defaultLevel, muted: false };
    });
    return initial;
  });

  // Export JSX Modal State
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [copiedJsx, setCopiedJsx] = useState(false);

  // Refs for 60fps Canvas & Precision Sequencer Timing
  const spectrumCanvasRef = useRef(null);
  const ambientCanvasRef = useRef(null);
  const patternRef = useRef(pattern);
  const bpmRef = useRef(bpm);
  const waveformRef = useRef(waveform);
  const stepCounterRef = useRef(0);
  const peakHoldRef = useRef(new Float32Array(64));
  const peakDbSmoothRef = useRef(-60);
  const lastActiveFreqRef = useRef(0);

  useEffect(() => {
    patternRef.current = pattern;
  }, [pattern]);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  useEffect(() => {
    waveformRef.current = waveform;
  }, [waveform]);

  const theme = STUDIO_THEMES[themeId] || STUDIO_THEMES.obsidian;
  const activeSwatch =
    PLAYER_SWATCHES.find((s) => s.id === playerConfig.swatchId) || PLAYER_SWATCHES[0];

  // Persist user settings in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(themeId));
    } catch {}
  }, [themeId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.BPM, JSON.stringify(bpm));
    } catch {}
  }, [bpm]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.WAVEFORM, JSON.stringify(waveform));
    } catch {}
  }, [waveform]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.PATTERN, JSON.stringify(pattern));
    } catch {}
  }, [pattern]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.PLAYER_CONFIG,
        JSON.stringify(playerConfig)
      );
    } catch {}
  }, [playerConfig]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.VOLUME,
        JSON.stringify(masterVolume)
      );
    } catch {}
    audioEngine.setMasterVolume(masterVolume / 100);
  }, [masterVolume]);

  // ============================================================================
  // 16-STEP SEQUENCER CLOCK LOOP
  // ============================================================================

  useEffect(() => {
    if (!isPlaying) {
      setCurrentStep(-1);
      stepCounterRef.current = 0;
      return;
    }

    audioEngine.init(masterVolume / 100);

    const triggerCurrentStep = () => {
      const step = stepCounterRef.current % STEPS_COUNT;
      setCurrentStep(step);

      const grid = patternRef.current;
      let highestFreq = 0;

      TRACK_DEFINITIONS.forEach((track) => {
        if (grid[track.id]?.[step]) {
          const f = audioEngine.triggerStep(track.id, step, waveformRef.current);
          if (f > highestFreq && f < 4000) {
            highestFreq = f;
          }
        }
      });

      if (highestFreq > 0) {
        lastActiveFreqRef.current = highestFreq;
      }

      stepCounterRef.current = (step + 1) % STEPS_COUNT;
    };

    triggerCurrentStep();
    const stepMs = (60 / bpm / 4) * 1000;
    const intervalId = window.setInterval(triggerCurrentStep, stepMs);

    return () => window.clearInterval(intervalId);
  }, [isPlaying, bpm]);

  // ============================================================================
  // TAB 2 EMBEDDABLE PLAYER LIVE DEMO PLAYBACK & PROGRESS TICKER
  // ============================================================================

  useEffect(() => {
    if (!demoPlayerPlaying) return;

    audioEngine.init(masterVolume / 100);
    const speedMultiplier = parseFloat(playerConfig.speed) || 1.0;
    const totalDurationSec = 225; // 03:45
    let pulseTick = 0;

    audioEngine.triggerPlayerDemoPulse(0);

    const id = window.setInterval(() => {
      pulseTick += 1;
      if (pulseTick % 2 === 0) {
        audioEngine.triggerPlayerDemoPulse(pulseTick / 2);
      }

      setDemoProgress((prev) => {
        const next = prev + (0.25 * speedMultiplier) / totalDurationSec;
        if (next >= 1) {
          setDemoPlayerPlaying(false);
          return 0;
        }
        return next;
      });
    }, 250);

    return () => window.clearInterval(id);
  }, [demoPlayerPlaying, playerConfig.speed]);

  // ============================================================================
  // TAB 3 AMBIENT SOUNDSCAPE ENGINE SYNC
  // ============================================================================

  useEffect(() => {
    audioEngine.syncAmbientChannels(ambientChannels, ambientActive);
  }, [ambientChannels, ambientActive]);

  useEffect(() => {
    return () => {
      audioEngine.stopAllAmbient();
    };
  }, []);

  // ============================================================================
  // TAB 1: 60FPS HTML5 CANVAS REAL-TIME SPECTRUM VISUALIZER
  // ============================================================================

  useEffect(() => {
    if (activeTab !== 'sequencer') return;

    let animId;
    const freqData = new Uint8Array(512);
    const timeData = new Uint8Array(1024);
    let telemetryFrameCount = 0;

    const renderFrame = (now) => {
      const canvas = spectrumCanvasRef.current;
      if (!canvas) {
        animId = requestAnimationFrame(renderFrame);
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.floor(rect.width * dpr));
      const targetH = Math.max(1, Math.floor(rect.height * dpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);

      const width = rect.width;
      const height = rect.height;

      // Clear & draw subtle studio engineering grid
      ctx.fillStyle = theme.canvasBg;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = theme.canvasGrid;
      ctx.lineWidth = 1;
      const gridStep = 32;
      for (let gx = 0; gx < width; gx += gridStep) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 0; gy < height; gy += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Pull live FFT & Time Domain data from Web Audio AnalyserNode
      const analyser = audioEngine.analyser;
      let hasLiveSignal = false;
      let rmsSum = 0;
      let maxBinIdx = 0;
      let maxBinVal = 0;

      if (analyser) {
        analyser.getByteFrequencyData(freqData);
        analyser.getByteTimeDomainData(timeData);

        for (let i = 0; i < 180; i++) {
          const val = freqData[i];
          if (val > 4) hasLiveSignal = true;
          if (val > maxBinVal) {
            maxBinVal = val;
            maxBinIdx = i;
          }
        }

        for (let i = 0; i < timeData.length; i++) {
          const norm = (timeData[i] - 128) / 128;
          rmsSum += norm * norm;
        }
      }

      const rms = Math.sqrt(rmsSum / timeData.length);
      const instantDb = rms > 0.0005 ? 20 * Math.log10(rms) : -60;
      peakDbSmoothRef.current =
        instantDb > peakDbSmoothRef.current
          ? instantDb
          : peakDbSmoothRef.current * 0.92 + instantDb * 0.08;

      telemetryFrameCount += 1;
      if (telemetryFrameCount % 6 === 0) {
        const nyquist = (audioEngine.ctx?.sampleRate || 48000) / 2;
        const binHz =
          maxBinVal > 12
            ? Math.round((maxBinIdx / freqData.length) * nyquist)
            : Math.round(lastActiveFreqRef.current);

        setLiveTelemetry({
          peakDb: Number(Math.max(-60, Math.min(0, peakDbSmoothRef.current)).toFixed(1)),
          activeFreq: hasLiveSignal ? binHz : 0
        });
      }

      const [c1, c2, c3] = theme.waveColors;
      const tSec = now / 1000;

      // MODE 1: MIRROR FREQUENCY BARS
      if (visualizerMode === 'bars') {
        const barCount = 56;
        const totalGap = (barCount - 1) * 4;
        const barW = Math.max(3, (width - 48 - totalGap) / barCount);
        const startX = (width - (barCount * barW + totalGap)) / 2;
        const centerY = height * 0.52;
        const maxHalfH = height * 0.38;

        const grad = ctx.createLinearGradient(0, centerY - maxHalfH, 0, centerY + maxHalfH);
        grad.addColorStop(0, c1);
        grad.addColorStop(0.5, c2);
        grad.addColorStop(1, c3);

        for (let i = 0; i < barCount; i++) {
          let normVal = 0;
          if (hasLiveSignal) {
            const bin = Math.floor(Math.pow(i / barCount, 1.35) * 140);
            normVal = freqData[bin] / 255;
          } else {
            // Smooth idle harmonic breathing wave when paused
            normVal =
              0.08 +
              0.06 * Math.sin(tSec * 2.4 + i * 0.22) +
              0.04 * Math.cos(tSec * 1.5 - i * 0.14);
          }

          // Peak-hold cap ballistic decay
          if (normVal > peakHoldRef.current[i]) {
            peakHoldRef.current[i] = normVal;
          } else {
            peakHoldRef.current[i] = Math.max(0, peakHoldRef.current[i] - 0.014);
          }

          const barHalfH = Math.max(3, normVal * maxHalfH);
          const x = startX + i * (barW + 4);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.roundRect(x, centerY - barHalfH, barW, barHalfH * 2, Math.min(4, barW / 2));
          ctx.fill();

          // Glowing peak cap
          const peakY = centerY - peakHoldRef.current[i] * maxHalfH - 4;
          ctx.fillStyle = c1;
          ctx.fillRect(x, peakY, barW, 2);
        }
      }

      // MODE 2: RADIAL BASS PULSE RING
      if (visualizerMode === 'radial') {
        const cx = width / 2;
        const cy = height / 2;
        const subEnergy = hasLiveSignal
          ? (freqData[1] + freqData[2] + freqData[3]) / (3 * 255)
          : 0.12 + 0.05 * Math.sin(tSec * 2.5);

        const baseRadius = Math.min(width, height) * 0.23 + subEnergy * 24;
        const spokes = 72;

        // Ambient radial aura
        const radialGlow = ctx.createRadialGradient(
          cx,
          cy,
          baseRadius * 0.4,
          cx,
          cy,
          baseRadius * 1.75
        );
        radialGlow.addColorStop(0, `${c1}33`);
        radialGlow.addColorStop(0.6, `${c2}14`);
        radialGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = radialGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, baseRadius * 1.75, 0, Math.PI * 2);
        ctx.fill();

        // Inner core ring
        ctx.strokeStyle = c2;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, baseRadius * 0.78, 0, Math.PI * 2);
        ctx.stroke();

        // Polar FFT spokes
        for (let i = 0; i < spokes; i++) {
          const angle = (i / spokes) * Math.PI * 2 - Math.PI / 2;
          const bin = Math.floor(((i % (spokes / 2)) / (spokes / 2)) * 120);
          const mag = hasLiveSignal
            ? (freqData[bin] / 255) * 48
            : 8 + 5 * Math.sin(tSec * 3 + i * 0.35);

          const r1 = baseRadius;
          const r2 = baseRadius + mag;

          ctx.strokeStyle = i % 2 === 0 ? c1 : c3;
          ctx.lineWidth = 2.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
          ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
          ctx.stroke();
        }
      }

      // MODE 3: SMOOTH HARMONIC OSCILLOSCOPE
      if (visualizerMode === 'oscilloscope') {
        const midY = height * 0.52;
        const amp = height * 0.34;
        const points = 160;

        // Secondary ghost harmonic layer
        ctx.strokeStyle = `${c3}66`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= points; i++) {
          const ratio = i / points;
          const x = ratio * width;
          const sampleIdx = Math.floor(ratio * (timeData.length - 1));
          const liveVal = hasLiveSignal ? (timeData[sampleIdx] - 128) / 128 : 0;
          const idleVal =
            Math.sin(ratio * Math.PI * 4 + tSec * 2.8) *
            0.12 *
            Math.sin(ratio * Math.PI);
          const y = midY + (hasLiveSignal ? liveVal * amp * 0.85 : idleVal * amp);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Primary glowing oscilloscope trace
        const lineGrad = ctx.createLinearGradient(0, 0, width, 0);
        lineGrad.addColorStop(0, c1);
        lineGrad.addColorStop(0.5, c2);
        lineGrad.addColorStop(1, c3);

        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i <= points; i++) {
          const ratio = i / points;
          const x = ratio * width;
          const sampleIdx = Math.floor(ratio * (timeData.length - 1));
          const liveVal = hasLiveSignal ? (timeData[sampleIdx] - 128) / 128 : 0;
          const idleVal =
            Math.sin(ratio * Math.PI * 6 - tSec * 3.4) *
            0.16 *
            Math.sin(ratio * Math.PI);
          const y = midY + (hasLiveSignal ? liveVal * amp * 1.15 : idleVal * amp);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.restore();
      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, [activeTab, visualizerMode, theme]);

  // ============================================================================
  // TAB 3: 60FPS MULTI-WAVE INTERFERENCE CANVAS FOR AMBIENT SOUNDSCAPE MIXER
  // ============================================================================

  useEffect(() => {
    if (activeTab !== 'ambient') return;

    let animId;

    const renderAmbientWaves = (now) => {
      const canvas = ambientCanvasRef.current;
      if (!canvas) {
        animId = requestAnimationFrame(renderAmbientWaves);
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.floor(rect.width * dpr));
      const targetH = Math.max(1, Math.floor(rect.height * dpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);

      const width = rect.width;
      const height = rect.height;
      const midY = height / 2;
      const t = now / 1000;

      ctx.fillStyle = theme.canvasBg;
      ctx.fillRect(0, 0, width, height);

      // Center equilibrium line
      ctx.strokeStyle = theme.canvasGrid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.stroke();

      const channelParams = [
        { id: 'drone', freq: 2.2, speed: 1.4, color: '#22D3EE' },
        { id: 'rain', freq: 5.5, speed: 3.1, color: '#34D399' },
        { id: 'binaural', freq: 3.6, speed: 2.2, color: '#A78BFA' },
        { id: 'crackle', freq: 8.2, speed: 4.5, color: '#FBBF24' }
      ];

      // Individual channel harmonic traces
      channelParams.forEach((cp) => {
        const ch = ambientChannels[cp.id];
        const ampFactor =
          ambientActive && ch && !ch.muted ? (ch.level / 100) * (height * 0.24) : 4;

        ctx.strokeStyle = `${cp.color}88`;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 4) {
          const normX = x / width;
          const envelope = Math.sin(normX * Math.PI);
          const y =
            midY +
            Math.sin(normX * Math.PI * cp.freq + t * cp.speed) *
              ampFactor *
              envelope;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      // Combined Interference Resultant Wave
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 3) {
        const normX = x / width;
        const envelope = Math.sin(normX * Math.PI);
        let sumY = 0;
        channelParams.forEach((cp) => {
          const ch = ambientChannels[cp.id];
          const amp =
            ambientActive && ch && !ch.muted ? (ch.level / 100) * (height * 0.14) : 2;
          sumY += Math.sin(normX * Math.PI * cp.freq + t * cp.speed) * amp;
        });
        const y = midY + sumY * envelope;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.restore();
      animId = requestAnimationFrame(renderAmbientWaves);
    };

    animId = requestAnimationFrame(renderAmbientWaves);
    return () => cancelAnimationFrame(animId);
  }, [activeTab, ambientChannels, ambientActive, theme]);

  // ============================================================================
  // SEQUENCER INTERACTION HANDLERS
  // ============================================================================

  const handleTogglePad = (trackId, stepIndex) => {
    const nextVal = !pattern[trackId][stepIndex];
    setPattern((prev) => ({
      ...prev,
      [trackId]: prev[trackId].map((cell, idx) =>
        idx === stepIndex ? (nextVal ? 1 : 0) : cell
      )
    }));

    // Instant tactile audio preview when activating a pad
    if (nextVal) {
      audioEngine.init(masterVolume / 100);
      const f = audioEngine.triggerStep(trackId, stepIndex, waveform);
      if (f > 0 && f < 4000) lastActiveFreqRef.current = f;
    }
  };

  const handleApplyPreset = (presetKey) => {
    const preset = PATTERN_PRESETS[presetKey];
    if (!preset) return;
    setActivePresetId(presetKey);
    setBpm(preset.bpm);
    setWaveform(preset.waveform);
    setPattern({
      bell: [...preset.grid.bell],
      pad: [...preset.grid.pad],
      bass: [...preset.grid.bass],
      hat: [...preset.grid.hat],
      kick: [...preset.grid.kick]
    });
    audioEngine.init(masterVolume / 100);
    audioEngine.triggerStep('bell', 0, preset.waveform);
  };

  const handleClearGrid = () => {
    setActivePresetId('custom');
    setPattern({
      bell: Array(STEPS_COUNT).fill(0),
      pad: Array(STEPS_COUNT).fill(0),
      bass: Array(STEPS_COUNT).fill(0),
      hat: Array(STEPS_COUNT).fill(0),
      kick: Array(STEPS_COUNT).fill(0)
    });
  };

  const handleRandomizeGroove = () => {
    setActivePresetId('custom');
    const randRow = (prob, accentSteps = []) =>
      Array.from({ length: STEPS_COUNT }, (_, i) => {
        if (accentSteps.includes(i)) return Math.random() < 0.85 ? 1 : 0;
        return Math.random() < prob ? 1 : 0;
      });

    setPattern({
      bell: randRow(0.32, [0, 6, 12]),
      pad: randRow(0.14, [0, 8]),
      bass: randRow(0.34, [0, 8]),
      hat: randRow(0.42, [2, 6, 10, 14]),
      kick: randRow(0.18, [0, 4, 8, 12])
    });

    audioEngine.init(masterVolume / 100);
    audioEngine.triggerStep('bell', 2, waveform);
  };

  // ============================================================================
  // EXPORT EMBEDDABLE PLAYER JSX CODE GENERATOR
  // ============================================================================

  const exportedPlayerJsx = useMemo(() => {
    const peaksSerialized = JSON.stringify(DEMO_WAVEFORM_PEAKS);
    const isCompact = playerConfig.layout === 'compact';

    return `import React, { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2 } from 'lucide-react';

const WAVEFORM_PEAKS = ${peaksSerialized};

export function EmbeddableAudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0.28);
  const [speed, setSpeed] = useState('${playerConfig.speed}');
  const totalSeconds = 225;

  useEffect(() => {
    if (!isPlaying) return;
    const rate = parseFloat(speed) || 1;
    const timer = setInterval(() => {
      setProgress((p) => (p + (0.25 * rate) / totalSeconds >= 1 ? 0 : p + (0.25 * rate) / totalSeconds));
    }, 250);
    return () => clearInterval(timer);
  }, [isPlaying, speed]);

  const formatTime = (sec) => {
    const s = Math.floor(sec);
    return \`\${String(Math.floor(s / 60)).padStart(2, '0')}:\${String(s % 60).padStart(2, '0')}\`;
  };

  const cycleSpeed = () => {
    const order = ['1.0x', '1.25x', '1.5x'];
    setSpeed(order[(order.indexOf(speed) + 1) % order.length]);
  };

  return (
    <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-950/95 p-${
      isCompact ? '3.5' : '5'
    } text-slate-100 shadow-2xl backdrop-blur-md">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsPlaying((v) => !v)}
          style={{ backgroundColor: '${activeSwatch.hex}' }}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white shadow-lg transition hover:scale-105"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h4 className="truncate text-sm font-bold text-white">
              ${playerConfig.title.replace(/'/g, "\\'")}
            </h4>
            <button
              onClick={cycleSpeed}
              className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-300 hover:border-slate-500"
            >
              {speed}
            </button>
          </div>
          <p className="truncate text-xs text-slate-400">
            ${playerConfig.creator.replace(/'/g, "\\'")}
          </p>

          {/* Interactive Scrubbable Waveform Bar */}
          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setProgress(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
            }}
            className="mt-3 flex h-9 cursor-pointer items-center gap-[3px]"
          >
            {WAVEFORM_PEAKS.map((peak, idx) => {
              const ratio = idx / WAVEFORM_PEAKS.length;
              const active = ratio <= progress;
              return (
                <div
                  key={idx}
                  style={{
                    height: \`\${peak}%\`,
                    backgroundColor: active ? '${activeSwatch.hex}' : '#334155'
                  }}
                  className="flex-1 rounded-full transition-colors duration-150"
                />
              );
            })}
          </div>

          <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] tabular-nums text-slate-400">
            <span>{formatTime(progress * totalSeconds)}</span>
            <span>{formatTime(totalSeconds)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}`;
  }, [playerConfig, activeSwatch]);

  const handleCopyJsx = async () => {
    try {
      await navigator.clipboard.writeText(exportedPlayerJsx);
      setCopiedJsx(true);
      setTimeout(() => setCopiedJsx(false), 2200);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = exportedPlayerJsx;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedJsx(true);
      setTimeout(() => setCopiedJsx(false), 2200);
    }
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div
      className={`flex min-h-screen w-full flex-col overflow-x-hidden tabular-nums transition-colors duration-200 ${theme.appBg}`}
    >
      {/* ==================================================================== */}
      {/* 1. TOP STUDIO HEADER                                                 */}
      {/* ==================================================================== */}
      <header
        className={`sticky top-0 z-30 border-b px-3 py-2.5 backdrop-blur-md lg:px-6 ${theme.headerBg}`}
      >
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          {/* Custom SVG Equalizer Logo + Title & Badge */}
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br p-0.5 shadow-md ${theme.primaryGrad}`}
            >
              <div
                className={`flex h-full w-full items-center justify-center rounded-[10px] ${
                  theme.isLight ? 'bg-[#FAF7F2]' : 'bg-[#090C14]'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect x="2.5" y="10" width="2.5" height="8" rx="1.25" fill="#22D3EE" />
                  <rect x="6.7" y="5" width="2.5" height="14" rx="1.25" fill="#34D399" />
                  <rect x="10.9" y="8" width="2.5" height="11" rx="1.25" fill="#F472B6" />
                  <rect x="15.1" y="3.5" width="2.5" height="16" rx="1.25" fill="#22D3EE" />
                  <rect x="19.3" y="9" width="2.5" height="9" rx="1.25" fill="#FBBF24" />
                </svg>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <h1 className="text-sm font-extrabold tracking-tight sm:text-base">
                WaveCraft Studio
              </h1>
              <span
                className={`hidden items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold sm:inline-flex ${theme.badgeAccent}`}
              >
                <Activity className="h-3 w-3" />
                Audio Spectrum & Player UI Lab
              </span>
            </div>
          </div>

          {/* 3 Studio Workspace Tabs */}
          <nav className="flex flex-wrap items-center gap-1.5">
            {[
              {
                id: 'sequencer',
                label: 'Live Spectrum & 16-Step Sequencer',
                shortLabel: 'Spectrum & Sequencer',
                icon: Sliders
              },
              {
                id: 'player',
                label: 'Embeddable Audio & AI Voice Player',
                shortLabel: 'Embeddable Player',
                icon: Headphones
              },
              {
                id: 'ambient',
                label: 'Ambient Soundscape Mixer',
                shortLabel: 'Ambient Mixer',
                icon: Waves
              }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? `${theme.primarySolid} border-transparent shadow-sm`
                      : theme.mutedBtn
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">{tab.label}</span>
                  <span className="xl:hidden">{tab.shortLabel}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Studio Controls: 3 Themes, Master Volume Slider, Export Player JSX */}
          <div className="flex items-center gap-2.5">
            {/* 3 Studio Themes Switcher */}
            <div
              className={`hidden md:flex items-center rounded-xl border p-0.5 ${theme.subPanelBg}`}
            >
              {[
                { id: 'obsidian', label: 'Obsidian Vinyl Dark', short: 'Obsidian' },
                { id: 'synthwave', label: 'Neon Synthwave', short: 'Synthwave' },
                { id: 'analog', label: 'Warm Analog Cream', short: 'Analog' }
              ].map((th) => {
                const active = themeId === th.id;
                return (
                  <button
                    key={th.id}
                    onClick={() => setThemeId(th.id)}
                    title={th.label}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      active
                        ? `${theme.primarySolid} shadow-sm`
                        : theme.isLight
                        ? 'text-stone-600 hover:text-stone-900'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="hidden 2xl:inline">{th.label}</span>
                    <span className="2xl:hidden">{th.short}</span>
                  </button>
                );
              })}
            </div>

            {/* Mobile Theme Cycler */}
            <button
              onClick={() => {
                const keys = ['obsidian', 'synthwave', 'analog'];
                setThemeId(keys[(keys.indexOf(themeId) + 1) % keys.length]);
              }}
              title={`Theme: ${theme.label}`}
              className={`md:hidden rounded-xl border p-2 ${theme.mutedBtn}`}
            >
              {theme.isLight ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Master Volume Slider */}
            <div
              className={`hidden sm:flex items-center gap-2 rounded-xl border px-2.5 py-1.5 ${theme.subPanelBg}`}
            >
              <button
                onClick={() => setMasterVolume((v) => (v > 0 ? 0 : 80))}
                className="text-slate-400 hover:text-cyan-400"
                title="Mute / Unmute Master"
              >
                {masterVolume === 0 ? (
                  <VolumeX className="h-3.5 w-3.5 text-rose-400" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={masterVolume}
                onChange={(e) => setMasterVolume(Number(e.target.value))}
                aria-label="Master Volume"
                className="h-1.5 w-16 cursor-pointer accent-cyan-500"
              />
              <span className="w-8 text-right font-mono text-[11px] font-semibold">
                {masterVolume}%
              </span>
            </div>

            {/* Primary "Export Player JSX" Button */}
            <button
              onClick={() => {
                setCopiedJsx(false);
                setExportModalOpen(true);
              }}
              className={`flex items-center gap-1.5 rounded-xl bg-gradient-to-r px-3.5 py-1.5 text-xs font-bold text-white shadow-md transition hover:opacity-95 ${theme.primaryGrad}`}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Export Player JSX</span>
            </button>
          </div>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* MAIN STUDIO WORKSPACE                                                */}
      {/* ==================================================================== */}
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 p-3 lg:p-6">
        {/* ================================================================== */}
        {/* TAB 1: LIVE SPECTRUM & 16-STEP SEQUENCER                           */}
        {/* ================================================================== */}
        {activeTab === 'sequencer' && (
          <>
            {/* TOP 60FPS HTML5 CANVAS REAL-TIME AUDIO VISUALIZER */}
            <section
              className={`relative overflow-hidden rounded-2xl border ${theme.panelBg}`}
            >
              {/* Canvas Top HUD Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/40 px-4 py-2.5">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isPlaying ? 'animate-ping bg-emerald-400' : 'bg-slate-500'
                      }`}
                    />
                    <span>Real-Time FFT Spectrum</span>
                  </span>

                  {/* Live Peak dB Meter & Active Frequency Readout */}
                  <div
                    className={`flex items-center gap-3 rounded-lg border px-2.5 py-1 font-mono text-[11px] ${theme.subPanelBg}`}
                  >
                    <span>
                      PEAK:{' '}
                      <strong
                        className={
                          liveTelemetry.peakDb > -6
                            ? 'text-rose-400'
                            : 'text-emerald-400'
                        }
                      >
                        {liveTelemetry.peakDb <= -59
                          ? '-∞ dB'
                          : `${liveTelemetry.peakDb.toFixed(1)} dB`}
                      </strong>
                    </span>
                    <span className="opacity-30">|</span>
                    <span>
                      FREQ:{' '}
                      <strong className="text-cyan-400">
                        {liveTelemetry.activeFreq > 0
                          ? `${liveTelemetry.activeFreq} Hz`
                          : 'IDLE'}
                      </strong>
                    </span>
                  </div>
                </div>

                {/* 3 Switchable Visualizer Modes */}
                <div
                  className={`flex flex-wrap items-center gap-1 rounded-xl border p-1 ${theme.subPanelBg}`}
                >
                  {[
                    { id: 'bars', label: 'Mirror Frequency Bars' },
                    { id: 'radial', label: 'Radial Bass Pulse Ring' },
                    { id: 'oscilloscope', label: 'Smooth Harmonic Oscilloscope' }
                  ].map((mode) => {
                    const active = visualizerMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        onClick={() => setVisualizerMode(mode.id)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                          active
                            ? theme.primarySolid
                            : theme.isLight
                            ? 'text-stone-600 hover:bg-stone-200/70'
                            : 'text-slate-400 hover:bg-slate-800'
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 60fps HTML5 Canvas */}
              <div className="h-48 w-full sm:h-56 lg:h-64">
                <canvas
                  ref={spectrumCanvasRef}
                  className="block h-full w-full"
                />
              </div>
            </section>

            {/* TRANSPORT & SYNTH CONTROLS BAR */}
            <section
              className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${theme.panelBg}`}
            >
              {/* Left: Play / Stop Loop + BPM Tempo Slider */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    if (!isPlaying) {
                      setDemoPlayerPlaying(false);
                      audioEngine.init(masterVolume / 100);
                    }
                    setIsPlaying((p) => !p);
                  }}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition ${
                    isPlaying
                      ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-500/25'
                      : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/25'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" />
                      <span>Stop Loop</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Play Loop</span>
                    </>
                  )}
                </button>

                {/* BPM Tempo Slider (75 to 145 BPM) */}
                <div
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${theme.subPanelBg}`}
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider opacity-70">
                    Tempo
                  </span>
                  <input
                    type="range"
                    min="75"
                    max="145"
                    value={bpm}
                    onChange={(e) => setBpm(Number(e.target.value))}
                    className="h-1.5 w-24 cursor-pointer accent-cyan-500 sm:w-32"
                  />
                  <span className="w-16 text-right font-mono text-xs font-extrabold text-cyan-400">
                    {bpm} BPM
                  </span>
                </div>
              </div>

              {/* Center: Synth Waveform Selector */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-bold uppercase tracking-wider opacity-70">
                  Waveform:
                </span>
                {[
                  { id: 'sine', label: 'Warm Sine' },
                  { id: 'triangle', label: 'Retro Triangle' },
                  { id: 'sawtooth', label: 'Lush Sawtooth' }
                ].map((wf) => {
                  const active = waveform === wf.id;
                  return (
                    <button
                      key={wf.id}
                      onClick={() => setWaveform(wf.id)}
                      className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                        active ? theme.primarySolid : theme.mutedBtn
                      }`}
                    >
                      {wf.label}
                    </button>
                  );
                })}
              </div>

              {/* Right: 3 One-Click Pattern Presets */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-bold uppercase tracking-wider opacity-70">
                  Groove:
                </span>
                {Object.values(PATTERN_PRESETS).map((preset) => {
                  const active = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => handleApplyPreset(preset.id)}
                      className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                        active ? theme.primarySolid : theme.mutedBtn
                      }`}
                    >
                      {preset.name}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* INTERACTIVE 16-STEP TACTILE BEAT & MELODY MATRIX */}
            <section
              className={`flex flex-1 flex-col justify-between rounded-2xl border p-4 ${theme.panelBg}`}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-extrabold tracking-tight">
                    16-Step Tactile Synth & Percussion Matrix
                  </h2>
                  <p className="text-xs opacity-65">
                    Click any pad to toggle notes & trigger instant Web Audio synthesis
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleRandomizeGroove}
                    className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${theme.mutedBtn}`}
                  >
                    <Shuffle className="h-3.5 w-3.5 text-cyan-400" />
                    <span>Randomize Groove</span>
                  </button>

                  <button
                    onClick={handleClearGrid}
                    className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${theme.mutedBtn}`}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-rose-400" />
                    <span>Clear Grid</span>
                  </button>
                </div>
              </div>

              {/* Matrix Grid Container */}
              <div className="overflow-x-auto pb-1">
                <div className="min-w-[760px] space-y-2">
                  {/* Step Number Header + Real-Time Playhead Indicator */}
                  <div className="grid grid-cols-[164px_repeat(16,minmax(0,1fr))] items-center gap-1.5">
                    <div className="px-2 text-[10px] font-bold uppercase tracking-widest opacity-50">
                      Track / Step
                    </div>
                    {Array.from({ length: STEPS_COUNT }, (_, stepIdx) => {
                      const isCurrent = currentStep === stepIdx;
                      const isBeatStart = stepIdx % 4 === 0;
                      return (
                        <div
                          key={stepIdx}
                          className={`flex h-6 items-center justify-center rounded-md font-mono text-[11px] font-bold transition-all ${
                            isCurrent
                              ? 'scale-105 bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/40'
                              : isBeatStart
                              ? 'bg-cyan-500/15 text-cyan-400'
                              : 'opacity-55'
                          }`}
                        >
                          {stepIdx + 1}
                        </div>
                      );
                    })}
                  </div>

                  {/* 5 Sequencer Tracks */}
                  {TRACK_DEFINITIONS.map((track) => {
                    const row = pattern[track.id] || Array(STEPS_COUNT).fill(0);
                    return (
                      <div
                        key={track.id}
                        className="grid grid-cols-[164px_repeat(16,minmax(0,1fr))] items-center gap-1.5"
                      >
                        {/* Track Label Badge */}
                        <div
                          className={`flex h-11 flex-col justify-center rounded-xl border px-3 ${theme.subPanelBg}`}
                        >
                          <span className="text-xs font-bold leading-tight">
                            {track.name}
                          </span>
                          <span className="text-[10px] opacity-60">
                            {track.subtitle}
                          </span>
                        </div>

                        {/* 16 Tactile Step Pads */}
                        {row.map((activeCell, stepIdx) => {
                          const isCurrent = currentStep === stepIdx;
                          const isEvenBeatGroup = Math.floor(stepIdx / 4) % 2 === 0;
                          const isOn = Boolean(activeCell);

                          return (
                            <button
                              key={stepIdx}
                              onClick={() => handleTogglePad(track.id, stepIdx)}
                              aria-label={`${track.name} step ${stepIdx + 1}`}
                              className={`relative h-11 rounded-xl border transition-all duration-100 active:scale-95 ${
                                isOn
                                  ? `${
                                      theme.isLight
                                        ? track.accentLight
                                        : track.accentDark
                                    } shadow-md`
                                  : isEvenBeatGroup
                                  ? theme.padOffEven
                                  : theme.padOffOdd
                              } ${
                                isCurrent
                                  ? 'ring-2 ring-white ring-offset-1 ring-offset-transparent brightness-125'
                                  : ''
                              }`}
                            >
                              {isOn && (
                                <span className="mx-auto block h-1.5 w-3 rounded-full bg-white/85" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </>
        )}

        {/* ================================================================== */}
        {/* TAB 2: EMBEDDABLE AUDIO & AI VOICE PLAYER BUILDER                  */}
        {/* ================================================================== */}
        {activeTab === 'player' && (
          <div className="grid flex-1 grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Customizer Controls (5 cols) */}
            <section
              className={`space-y-4 rounded-2xl border p-5 lg:col-span-5 ${theme.panelBg}`}
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                  Widget Customizer
                </span>
                <h2 className="text-base font-extrabold">
                  Embeddable Audio & AI Voice Player
                </h2>
                <p className="mt-0.5 text-xs opacity-70">
                  Configure your SaaS podcast, voiceover, or music player card and
                  export clean React JSX.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Track / Episode Title
                  </label>
                  <input
                    type="text"
                    value={playerConfig.title}
                    onChange={(e) =>
                      setPlayerConfig({ ...playerConfig, title: e.target.value })
                    }
                    className={`w-full rounded-xl border px-3 py-2 text-xs font-medium outline-none transition ${theme.inputBg}`}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Creator / Host Name
                  </label>
                  <input
                    type="text"
                    value={playerConfig.creator}
                    onChange={(e) =>
                      setPlayerConfig({ ...playerConfig, creator: e.target.value })
                    }
                    className={`w-full rounded-xl border px-3 py-2 text-xs font-medium outline-none transition ${theme.inputBg}`}
                  />
                </div>

                {/* 5 Accent Color Swatches */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold">
                    Accent Color Swatch
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {PLAYER_SWATCHES.map((sw) => {
                      const selected = playerConfig.swatchId === sw.id;
                      return (
                        <button
                          key={sw.id}
                          onClick={() =>
                            setPlayerConfig({ ...playerConfig, swatchId: sw.id })
                          }
                          className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                            selected
                              ? 'border-white ring-2 ring-cyan-400/50'
                              : theme.mutedBtn
                          }`}
                        >
                          <span
                            style={{ backgroundColor: sw.hex }}
                            className="h-3.5 w-3.5 rounded-full"
                          />
                          <span>{sw.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Player Layout Selector */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold">
                    Player Layout Style
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'compact', label: 'Compact Glass Bar' },
                      { id: 'rich', label: 'Rich Podcast Card' }
                    ].map((ly) => {
                      const active = playerConfig.layout === ly.id;
                      return (
                        <button
                          key={ly.id}
                          onClick={() =>
                            setPlayerConfig({ ...playerConfig, layout: ly.id })
                          }
                          className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                            active ? theme.primarySolid : theme.mutedBtn
                          }`}
                        >
                          {ly.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Playback Speed Pill */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold">
                    Default Playback Speed
                  </label>
                  <div className="flex gap-2">
                    {['1.0x', '1.25x', '1.5x'].map((spd) => {
                      const active = playerConfig.speed === spd;
                      return (
                        <button
                          key={spd}
                          onClick={() =>
                            setPlayerConfig({ ...playerConfig, speed: spd })
                          }
                          className={`flex-1 rounded-xl border py-1.5 font-mono text-xs font-bold transition ${
                            active ? theme.primarySolid : theme.mutedBtn
                          }`}
                        >
                          {spd}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Right Live Interactive Preview Stage (7 cols) */}
            <section
              className={`flex flex-col items-center justify-center rounded-2xl border p-6 lg:col-span-7 ${theme.panelBg}`}
            >
              <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider opacity-65">
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                <span>Interactive Live Widget Preview (Click Play or Scrub Waveform)</span>
              </div>

              {/* LIVE WORKING PLAYER CARD */}
              <div
                className={`w-full max-w-xl rounded-3xl border shadow-2xl transition-all ${
                  playerConfig.layout === 'compact' ? 'p-4' : 'p-6'
                } ${
                  theme.isLight
                    ? 'border-stone-300 bg-white text-stone-900'
                    : 'border-slate-800 bg-[#0A0D14]/95 text-slate-100'
                }`}
              >
                {playerConfig.layout === 'rich' && (
                  <div className="mb-4 flex items-center justify-between">
                    <span
                      style={{
                        backgroundColor: `${activeSwatch.hex}22`,
                        color: activeSwatch.hex
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold"
                    >
                      <Mic className="h-3 w-3" />
                      AI Neural Voice & Spatial Mix
                    </span>
                    <span className="font-mono text-[11px] opacity-60">
                      24-BIT • 48KHZ
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-4">
                  {/* Play / Pause Button */}
                  <button
                    onClick={() => {
                      if (!demoPlayerPlaying) {
                        setIsPlaying(false);
                        audioEngine.init(masterVolume / 100);
                      }
                      setDemoPlayerPlaying((v) => !v);
                    }}
                    style={{ backgroundColor: activeSwatch.hex }}
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white shadow-lg transition hover:scale-105 active:scale-95"
                  >
                    {demoPlayerPlaying ? (
                      <Pause className="h-6 w-6 fill-current" />
                    ) : (
                      <Play className="ml-0.5 h-6 w-6 fill-current" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate text-sm font-extrabold sm:text-base">
                        {playerConfig.title || 'Untitled Audio Episode'}
                      </h3>

                      {/* Interactive Playback Speed Pill */}
                      <button
                        onClick={() => {
                          const speeds = ['1.0x', '1.25x', '1.5x'];
                          const next =
                            speeds[(speeds.indexOf(playerConfig.speed) + 1) % speeds.length];
                          setPlayerConfig({ ...playerConfig, speed: next });
                        }}
                        className={`shrink-0 rounded-lg border px-2.5 py-0.5 font-mono text-xs font-bold transition ${theme.mutedBtn}`}
                      >
                        {playerConfig.speed}
                      </button>
                    </div>

                    <p className="mt-0.5 truncate text-xs opacity-65">
                      {playerConfig.creator || 'Creator Feed'}
                    </p>

                    {/* Scrubbable 48-Bar Waveform Progress Bar */}
                    <div
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const ratio = Math.max(
                          0,
                          Math.min(1, (e.clientX - rect.left) / rect.width)
                        );
                        setDemoProgress(ratio);
                        audioEngine.init(masterVolume / 100);
                        audioEngine.triggerPlayerDemoPulse(Math.floor(ratio * 8));
                      }}
                      title="Click anywhere to scrub waveform"
                      className="mt-3.5 flex h-10 cursor-pointer items-center gap-[3px]"
                    >
                      {DEMO_WAVEFORM_PEAKS.map((peak, idx) => {
                        const barRatio = idx / DEMO_WAVEFORM_PEAKS.length;
                        const isPlayed = barRatio <= demoProgress;
                        const animatedHeight = demoPlayerPlaying
                          ? Math.max(
                              18,
                              Math.min(
                                100,
                                peak + Math.sin(demoProgress * 90 + idx * 0.7) * 14
                              )
                            )
                          : peak;

                        return (
                          <div
                            key={idx}
                            style={{
                              height: `${animatedHeight}%`,
                              backgroundColor: isPlayed
                                ? activeSwatch.hex
                                : theme.isLight
                                ? '#D6D3D1'
                                : '#263042'
                            }}
                            className="flex-1 rounded-full transition-all duration-150"
                          />
                        );
                      })}
                    </div>

                    {/* Timecodes & Skip Controls */}
                    <div className="mt-2 flex items-center justify-between text-xs opacity-75">
                      <span className="font-mono text-[11px]">
                        {formatSeconds(demoProgress * 225)}
                      </span>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() =>
                            setDemoProgress((p) => Math.max(0, p - 15 / 225))
                          }
                          className="flex items-center gap-1 text-[11px] font-semibold hover:opacity-100"
                        >
                          <SkipBack className="h-3.5 w-3.5" />
                          <span>15s</span>
                        </button>
                        <button
                          onClick={() =>
                            setDemoProgress((p) => Math.min(0.99, p + 15 / 225))
                          }
                          className="flex items-center gap-1 text-[11px] font-semibold hover:opacity-100"
                        >
                          <span>15s</span>
                          <SkipForward className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="font-mono text-[11px]">03:45</span>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setCopiedJsx(false);
                  setExportModalOpen(true);
                }}
                className={`mt-6 flex items-center gap-2 rounded-xl bg-gradient-to-r px-4 py-2 text-xs font-bold text-white shadow-lg transition hover:opacity-95 ${theme.primaryGrad}`}
              >
                <Code2 className="h-4 w-4" />
                <span>Get Copy-Ready React JSX for This Player</span>
              </button>
            </section>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 3: AMBIENT SOUNDSCAPE MIXER                                    */}
        {/* ================================================================== */}
        {activeTab === 'ambient' && (
          <div className="flex flex-1 flex-col gap-4">
            {/* Live Multi-Wave Interference Canvas Display */}
            <section
              className={`overflow-hidden rounded-2xl border ${theme.panelBg}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/40 px-4 py-3">
                <div>
                  <h2 className="text-sm font-extrabold">
                    Multi-Channel Wave Interference & Focus Soundscape
                  </h2>
                  <p className="text-xs opacity-65">
                    Real-time procedural Web Audio synthesis blended across 4 harmonic layers
                  </p>
                </div>

                <button
                  onClick={() => {
                    if (!ambientActive) {
                      audioEngine.init(masterVolume / 100);
                    }
                    setAmbientActive((a) => !a);
                  }}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold text-white shadow-md transition ${
                    ambientActive
                      ? 'bg-rose-600 hover:bg-rose-500'
                      : 'bg-emerald-600 hover:bg-emerald-500'
                  }`}
                >
                  {ambientActive ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>Mute Ambient Engine</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>Engage Soundscape Engine</span>
                    </>
                  )}
                </button>
              </div>

              <div className="h-48 w-full sm:h-56">
                <canvas
                  ref={ambientCanvasRef}
                  className="block h-full w-full"
                />
              </div>
            </section>

            {/* 4 Independent Procedural Web Audio Ambient Channels */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {AMBIENT_CHANNEL_DEFS.map((chDef) => {
                const state = ambientChannels[chDef.id] || {
                  level: chDef.defaultLevel,
                  muted: false
                };
                const isChannelLive = ambientActive && !state.muted && state.level > 0;

                return (
                  <div
                    key={chDef.id}
                    className={`flex flex-col justify-between rounded-2xl border p-4 transition ${theme.panelBg}`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            style={{ backgroundColor: chDef.color }}
                            className={`h-3 w-3 rounded-full ${
                              isChannelLive ? 'animate-pulse' : 'opacity-40'
                            }`}
                          />
                          <h3 className="text-sm font-extrabold">{chDef.name}</h3>
                        </div>

                        <button
                          onClick={() => {
                            if (!ambientActive) {
                              setAmbientActive(true);
                            }
                            setAmbientChannels((prev) => ({
                              ...prev,
                              [chDef.id]: {
                                ...prev[chDef.id],
                                muted: !prev[chDef.id].muted
                              }
                            }));
                          }}
                          className={`rounded-lg border px-2 py-1 text-[11px] font-bold transition ${
                            state.muted
                              ? 'border-rose-500/40 bg-rose-500/15 text-rose-400'
                              : theme.mutedBtn
                          }`}
                        >
                          {state.muted ? 'Muted' : 'Active'}
                        </button>
                      </div>

                      <p className="mt-1.5 text-xs opacity-65">
                        {chDef.description}
                      </p>
                    </div>

                    <div className="mt-5 space-y-2">
                      <div className="flex items-center justify-between font-mono text-xs font-bold">
                        <span className="opacity-65">CHANNEL GAIN</span>
                        <span style={{ color: chDef.color }}>
                          {state.muted ? '0%' : `${state.level}%`}
                        </span>
                      </div>

                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={state.level}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (!ambientActive && val > 0) {
                            setAmbientActive(true);
                          }
                          setAmbientChannels((prev) => ({
                            ...prev,
                            [chDef.id]: {
                              level: val,
                              muted: val === 0 ? true : false
                            }
                          }));
                        }}
                        style={{ accentColor: chDef.color }}
                        className="h-2 w-full cursor-pointer"
                      />
                    </div>
                  </div>
                );
              })}
            </section>
          </div>
        )}
      </main>

      {/* ==================================================================== */}
      {/* 5. "EXPORT PLAYER JSX" MODAL                                         */}
      {/* ==================================================================== */}
      {exportModalOpen && (
        <div
          onClick={() => setExportModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${
              theme.isLight
                ? 'border-stone-300 bg-[#FAF7F2] text-stone-900'
                : 'border-slate-800 bg-[#0B0E17] text-slate-100'
            }`}
          >
            {/* Modal Header */}
            <div
              className={`flex items-center justify-between border-b px-5 py-4 ${
                theme.isLight ? 'border-stone-300' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400">
                  <Code2 className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold">
                    Export Embeddable Audio Player JSX
                  </h3>
                  <p className="text-xs opacity-65">
                    Copy-ready React + Tailwind CSS component configured with &ldquo;
                    {playerConfig.title}&rdquo;
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyJsx}
                  className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-white transition ${
                    copiedJsx
                      ? 'bg-emerald-600'
                      : 'bg-cyan-600 hover:bg-cyan-500'
                  }`}
                >
                  {copiedJsx ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy JSX Code</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => setExportModalOpen(false)}
                  className="rounded-lg p-1.5 opacity-70 hover:bg-slate-800/40 hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Code Preview */}
            <div className="flex-1 overflow-auto p-5">
              <pre
                className={`overflow-x-auto rounded-xl border p-4 font-mono text-xs leading-relaxed ${
                  theme.isLight
                    ? 'border-stone-300 bg-stone-950 text-stone-100'
                    : 'border-slate-800 bg-[#06080D] text-slate-200'
                }`}
              >
                <code>{exportedPlayerJsx}</code>
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}