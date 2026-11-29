import React, {CSSProperties} from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// ICTRA palette. Signal colours stay the same everywhere.
export const C = {
  paper: '#f5f2ea', ink: '#14262e', teal: '#0d6c86', eeg: '#2a78d6', ecg: '#d95926', emg: '#199e70', acc: '#6b4fbb',
  muted: '#60707a', rule: '#ddd6c6', alert: '#c43c34', white: '#ffffff', dark: '#0b1318', glow: '#7fd8ee',
};
export const SERIF = 'Fraunces';
export const SANS = 'Inter';
export const SIG = [
  {k: 'eeg', name: 'EEG', sub: 'brain activity', c: C.eeg},
  {k: 'ecg', name: 'ECG', sub: 'heart activity', c: C.ecg},
  {k: 'emg', name: 'EMG', sub: 'muscle activity', c: C.emg},
  {k: 'acc', name: 'Movement', sub: 'accelerometer', c: C.acc},
] as const;

export type Step = {t: number; vid?: string; ss?: number; freeze?: number};
export type Seg = {name: string; who: string | null; kind: 'real' | 'vo'; start: number; dur: number; clip: string | null; pieces: number[][]; steps: Step[]};
export type Cue = {s: number; e: number; text: string; wt: number[]; zh?: string};
export type Data = {fps: number; frames: number; audio: string; segments: Seg[]; cues: Cue[]};
export type SceneProps = {seg: Seg; w: number; h: number};

export const clip = (name: string) => staticFile(`clips/${name}`);
export const img = (name: string) => staticFile(`img/${name}`);

/** Step timing inside a segment: on(i) is a 0..1 spring that starts when step i is spoken. */
export const useSteps = (steps: Step[]) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const start = (i: number) => (steps[i] ? Math.round(steps[i].t * fps) : 1e7);
  const on = (i: number, delay = 0, damping = 200) => spring({frame: frame - start(i) - delay, fps, config: {damping}});
  const pop = (i: number, delay = 0) => spring({frame: frame - start(i) - delay, fps, config: {damping: 11, mass: 0.6}});
  const since = (i: number) => frame - start(i);
  return {frame, fps, start, on, pop, since};
};

export const Rise: React.FC<{p: number; dy?: number; dx?: number; style?: CSSProperties; children: React.ReactNode}> = ({p, dy = 28, dx = 0, style, children}) => (
  <div style={{opacity: Math.min(1, p * 1.4), transform: `translate(${(1 - p) * dx}px, ${(1 - p) * dy}px)`, ...style}}>{children}</div>
);

export const Layer: React.FC<{p: number; children: React.ReactNode; style?: CSSProperties}> = ({p, children, style}) =>
  p <= 0.001 ? null : <div style={{position: 'absolute', inset: 0, opacity: p, ...style}}>{children}</div>;

/** Serif headline whose words rise one after another. */
export const Headline: React.FC<{text: string; from?: number; size?: number; color?: string; width?: number | string; gap?: number; style?: CSSProperties}> = ({text, from = 0, size = 64, color = C.ink, width = '100%', gap = 3, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: size, lineHeight: 1.1, color, width, letterSpacing: -0.5, ...style}}>
      {text.split(' ').map((w, i) => {
        const p = spring({frame: frame - from - i * gap, fps, config: {damping: 200}});
        return (
          <span key={i} style={{display: 'inline-block', marginRight: '0.26em', opacity: p, transform: `translateY(${(1 - p) * size * 0.45}px)`}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

export const Tag: React.FC<{children: React.ReactNode; color?: string; p?: number}> = ({children, color = C.teal, p = 1}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: 3, textTransform: 'uppercase', color, opacity: p}}>
    <div style={{width: 44 * p, height: 4, borderRadius: 2, background: color}} />
    {children}
  </div>
);

export const Card: React.FC<{style?: CSSProperties; children?: React.ReactNode; accent?: string}> = ({style, children, accent}) => (
  <div
    style={{
      background: 'rgba(255,255,255,0.92)', borderRadius: 26, border: `2px solid ${accent ?? 'rgba(20,38,46,0.08)'}`,
      boxShadow: '0 24px 60px -28px rgba(20,38,46,0.35), 0 2px 6px rgba(20,38,46,0.05)', ...style,
    }}
  >
    {children}
  </div>
);

export const Pill: React.FC<{color?: string; filled?: boolean; size?: number; style?: CSSProperties; children: React.ReactNode}> = ({color = C.teal, filled = true, size = 28, style, children}) => (
  <div
    style={{
      display: 'inline-flex', alignItems: 'center', gap: 12, padding: `${size * 0.36}px ${size * 0.72}px`, borderRadius: 999,
      background: filled ? color : 'transparent', border: `3px solid ${color}`, color: filled ? '#fff' : color,
      fontFamily: SANS, fontWeight: 650, fontSize: size, lineHeight: 1.15, boxShadow: filled ? `0 14px 30px -14px ${color}` : 'none', ...style,
    }}
  >
    {children}
  </div>
);

export const Note: React.FC<{children: React.ReactNode; light?: boolean; style?: CSSProperties}> = ({children, light, style}) => (
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, fontFamily: SANS, fontSize: 20, lineHeight: 1.3, color: light ? 'rgba(255,255,255,0.72)' : C.muted, ...style}}>{children}</div>
);

const fmt = (v: number, decimals: number) => {
  const s = v.toFixed(decimals);
  const [a, b] = s.split('.');
  return a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (b ? '.' + b : '');
};

/** Number that counts up to its final value. The value shown at rest is exactly `to`. */
export const CountUp: React.FC<{to: number; p: number; decimals?: number; prefix?: string; suffix?: string; style?: CSSProperties}> = ({to, p, decimals = 0, prefix = '', suffix = '', style}) => (
  <span style={{fontFamily: SERIF, fontWeight: 600, fontVariantNumeric: 'tabular-nums', ...style}}>
    {prefix}
    {fmt(p >= 0.995 ? to : to * interpolate(p, [0, 1], [0, 1]), decimals)}
    {suffix}
  </span>
);

const wave = (kind: string, u: number, ph: number) => {
  switch (kind) {
    case 'eeg':
      return 0.34 * Math.sin(40 * u + ph * 3) + 0.28 * Math.sin(97 * u + ph * 5.1) + 0.2 * Math.sin(190 * u + ph * 8);
    case 'ecg': {
      const x = (u * 8 + ph * 0.55) % 1;
      return x > 0.47 && x < 0.5 ? (x - 0.47) * 31 : x >= 0.5 && x < 0.53 ? 0.93 - (x - 0.5) * 42 : x >= 0.53 && x < 0.56 ? -0.33 + (x - 0.53) * 11 : 0.07 * Math.sin(6.3 * x);
    }
    case 'emg':
      return 0.55 * Math.sin(170 * u + ph * 9) * (0.2 + 0.8 * Math.max(0, Math.sin(6.3 * (u * 1.4 + ph * 0.25))) ** 2);
    case 'noisy': {
      const x = (u * 8 + ph * 0.55) % 1;
      return (x > 0.47 && x < 0.53 ? 0.5 : 0) + 0.42 * Math.sin(55 * u + ph * 7) + 0.3 * Math.sin(131 * u + ph * 11) + 0.2 * Math.sin(277 * u + ph * 5);
    }
    default:
      return 0.5 * Math.sin(13 * u + ph * 1.6) + 0.24 * Math.sin(31 * u + ph * 2.7);
  }
};

/** Animated illustrative trace. These are drawn curves, not recordings; scenes that use them say so. */
export const Trace: React.FC<{kind: string; color: string; w: number; h: number; speed?: number; stroke?: number; glow?: boolean; opacity?: number}> = ({kind, color, w, h, speed = 1, stroke = 3.5, glow = true, opacity = 1}) => {
  const frame = useCurrentFrame();
  const ph = (frame / 30) * speed;
  let d = '';
  for (let x = 0; x <= w; x += 3) {
    const y = h / 2 - wave(kind, x / w, ph) * (h / 2 - stroke);
    d += (x === 0 ? 'M' : 'L') + x + ' ' + y.toFixed(1);
  }
  return (
    <svg width={w} height={h} style={{opacity, overflow: 'visible'}}>
      {glow ? <path d={d} fill="none" stroke={color} strokeWidth={stroke * 3} strokeLinecap="round" strokeLinejoin="round" opacity={0.14} /> : null}
      <path d={d} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Photo with a slow push-in. */
export const KenBurns: React.FC<{src: string; from?: number; to?: number; pos?: string; fit?: 'cover' | 'contain'; style?: CSSProperties}> = ({src, from = 1.04, to = 1.14, pos = '50% 50%', fit = 'cover', style}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const s = interpolate(frame, [0, durationInFrames], [from, to]);
  return <Img src={src} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: fit, objectPosition: pos, transform: `scale(${s})`, ...style}} />;
};

/** Dashed connector whose dashes flow from start to end. */
export const Flow: React.FC<{d: string; color: string; p?: number; width?: number}> = ({d, color, p = 1, width = 4}) => {
  const frame = useCurrentFrame();
  return (
    <g opacity={p}>
      <path d={d} fill="none" stroke={color} strokeWidth={width} opacity={0.22} strokeLinecap="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="10 18" strokeDashoffset={-frame * 1.6} />
    </g>
  );
};

export const Arrow: React.FC<{color?: string; p?: number; w?: number}> = ({color = C.teal, p = 1, w = 54}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={w} height={24} style={{opacity: p, flex: 'none'}}>
      <line x1={2} y1={12} x2={w - 10} y2={12} stroke={color} strokeWidth={4} strokeLinecap="round" strokeDasharray="6 10" strokeDashoffset={-frame * 1.2} />
      <path d={`M${w - 14} 4 L${w - 3} 12 L${w - 14} 20`} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const Person: React.FC<{color: string; size?: number}> = ({color, size = 34}) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 40 50">
    <circle cx={20} cy={12} r={10} fill={color} />
    <path d="M2 50 C2 30 10 25 20 25 C30 25 38 30 38 50 Z" fill={color} />
  </svg>
);

/** Marker tying a scene to one of the AI4K12 "Five Big Ideas in AI" named in the WAICY rubric. */
export const BigIdea: React.FC<{n: number; name: string; p?: number; line?: string}> = ({n, name, p = 1, line}) => (
  <div style={{position: 'absolute', right: 0, top: -10, display: 'flex', alignItems: 'center', gap: 12, padding: line ? '8px 22px 8px 8px' : '8px 20px 8px 8px', borderRadius: line ? 26 : 999, background: 'rgba(20,38,46,0.92)', opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * -16}px)`, boxShadow: '0 14px 30px -16px rgba(20,38,46,0.8)'}}>
    <div style={{width: 40, height: 40, borderRadius: 20, background: C.glow, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 22, flex: 'none'}}>{n}</div>
    <div style={{fontFamily: SANS, lineHeight: 1.1}}>
      <div style={{fontSize: 13, fontWeight: 700, letterSpacing: 2, color: C.glow}}>BIG IDEA IN AI</div>
      <div style={{fontSize: 22, fontWeight: 700, color: '#fff'}}>{name}</div>
      {line ? <div style={{fontSize: 17, fontWeight: 600, color: 'rgba(255,255,255,0.85)', maxWidth: 400, marginTop: 3, lineHeight: 1.25}}>{line}</div> : null}
    </div>
  </div>
);

/** Says which model a result comes from. Offline = v02g (features from the whole recording); real-time = v11 (causal). */
export const ModelChip: React.FC<{kind: 'offline' | 'realtime'; p?: number; style?: CSSProperties}> = ({kind, p = 1, style}) => {
  const c = kind === 'offline' ? C.teal : C.ecg;
  return (
    <div style={{position: 'absolute', top: -4, right: 0, padding: '6px 14px', borderRadius: 999, border: `2px solid ${c}`, color: c, background: 'rgba(255,255,255,0.85)', fontFamily: SANS, fontSize: 20, fontWeight: 700, letterSpacing: 1, opacity: Math.min(1, p * 1.5), ...style}}>
      {kind === 'offline' ? 'ICTRA OFFLINE MODEL' : 'ICTRA REAL-TIME MODEL'}
    </div>
  );
};
