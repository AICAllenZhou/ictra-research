import React from 'react';
import {AbsoluteFill, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FRAUNCES, INTER} from './fonts';
import framing from './data/framing.json';
import {C, Cue, Data, SANS, SERIF, SceneProps, Seg, clip, img} from './lib';

const PORTRAIT: Record<string, string> = {Constance: 'constance-full.png', Carina: 'carina-full.jpg'};
// Horizontal focus of the speaker inside landscape clips (0 = left edge, 1 = right edge).
const FOCUS: Record<string, string> = {'0ff39f58019b5d062cbfee98ea1100e4.mp4': '45% 50%'};

export const SPLIT = {x: 752, y: 64, w: 1104, h: 850};
export const FULL = {x: 96, y: 64, w: 1728, h: 850};

// Fraunces and Inter are embedded in the bundle (src/fonts.ts) and added to the page once.
let fontsReady: Promise<unknown> | null = null;
const loadFonts = () => {
  fontsReady ??= Promise.all(
    ([['Fraunces', FRAUNCES], ['Inter', INTER]] as const).map(([family, b64]) => {
      const face = new FontFace(family, `url(data:font/ttf;base64,${b64})`, {weight: '100 900'});
      return face.load().then((f) => document.fonts.add(f));
    }),
  );
  return fontsReady;
};

/** Holds every frame until the fonts are in. The wait is created and cleared inside a component: a wait created at
 *  module level was never cleared by the renderer, and its 60 s timer then killed any chunk that took longer to render. */
const FontGate: React.FC = () => {
  const [handle] = React.useState(() => delayRender('Loading Fraunces and Inter'));
  React.useEffect(() => {
    loadFonts()
      .catch((e) => console.error(e))
      .finally(() => continueRender(handle));
  }, [handle]);
  return null;
};

/** Paper background with two slow, very soft colour fields and a dot grid. */
const Backdrop: React.FC = () => {
  const f = useCurrentFrame();
  const a = Math.sin(f / 240) * 60;
  const b = Math.cos(f / 300) * 80;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <div style={{position: 'absolute', left: 900 + a, top: -260 + b, width: 1100, height: 1100, borderRadius: '50%', background: 'radial-gradient(circle, rgba(13,108,134,0.16), rgba(13,108,134,0) 65%)'}} />
      <div style={{position: 'absolute', left: 300 - b, top: 520 + a, width: 1200, height: 1000, borderRadius: '50%', background: 'radial-gradient(circle, rgba(217,89,38,0.08), rgba(217,89,38,0) 65%)'}} />
      <div style={{position: 'absolute', left: 1300 + b, top: 500 - a, width: 900, height: 900, borderRadius: '50%', background: 'radial-gradient(circle, rgba(107,79,187,0.08), rgba(107,79,187,0) 65%)'}} />
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(20,38,46,0.10) 1.4px, transparent 1.6px)', backgroundSize: '34px 34px', opacity: 0.55}} />
    </AbsoluteFill>
  );
};

/** Round on-camera inset for a speaker whose segment uses the whole frame for graphics or a replay.
 *  Uses the same face framing as the speaker cards, scaled down; holds the last frame through any silent hold. */
const PIP = {x: 1642, y: 690, d: 232};
const PipSpeaker: React.FC<{seg: Seg}> = ({seg}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  // A continuation segment (name ending in B) keeps the inset on screen instead of animating it in again.
  const inP = seg.name.endsWith('B') ? 1 : spring({frame: f - 4, fps, config: {damping: 200}});
  const fr = (framing as Record<string, {w: number; h: number; left: number; top: number}>)[seg.clip ?? ''];
  const k = (PIP.d * 0.54) / 290;
  const style: React.CSSProperties = fr
    ? {position: 'absolute', left: fr.left * k + PIP.d / 2 - 320 * k, top: fr.top * k + PIP.d * 0.55 - 400 * k, width: fr.w * k, height: fr.h * k, maxWidth: 'none'}
    : {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};
  let acc = 0;
  const pieces = seg.pieces.map(([a, b]) => {
    const from = Math.round(acc * fps);
    acc += b - a;
    return {a, from, dur: Math.round((b - a) * fps)};
  });
  const last = pieces[pieces.length - 1];
  const end = last.from + last.dur;
  return (
    <div style={{position: 'absolute', left: PIP.x, top: PIP.y, width: PIP.d, opacity: inP, transform: `scale(${0.85 + 0.15 * inP})`, transformOrigin: '50% 100%'}}>
      <div style={{width: PIP.d, height: PIP.d, borderRadius: PIP.d / 2, overflow: 'hidden', position: 'relative', background: C.ink, boxShadow: `0 26px 50px -22px rgba(0,0,0,0.75), 0 0 0 5px rgba(255,255,255,0.9), 0 0 0 9px ${C.teal}`}}>
        {pieces.map((p, i) => (
          <Sequence key={i} from={p.from} durationInFrames={p.dur + (i === pieces.length - 1 ? 0 : 2)} layout="none">
            <OffthreadVideo src={clip(seg.clip!)} startFrom={Math.round(p.a * fps)} muted style={style} />
          </Sequence>
        ))}
        {f >= end ? (
          <Freeze frame={Math.max(0, last.dur - 1)}>
            <OffthreadVideo src={clip(seg.clip!)} startFrom={Math.round(last.a * fps)} muted style={style} />
          </Freeze>
        ) : null}
      </div>
      <div style={{display: 'flex', justifyContent: 'center', marginTop: -20, position: 'relative'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 8, padding: '7px 18px 7px 12px', borderRadius: 999, background: 'rgba(13,108,134,0.95)'}}>
          <div style={{width: 10, height: 10, borderRadius: 5, background: C.glow, boxShadow: `0 0 10px ${C.glow}`}} />
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 24, color: '#fff'}}>{seg.who}</div>
        </div>
      </div>
    </div>
  );
};

const SpeakerCard: React.FC<{seg: Seg}> = ({seg}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inP = spring({frame: f, fps, config: {damping: 200}});
  const nameP = spring({frame: f - 8, fps, config: {damping: 200}});
  let acc = 0;
  // Face-detected framing (../facegrade.py): same face width and centre in every card.
  const fr = (framing as Record<string, {w: number; h: number; left: number; top: number}>)[seg.clip ?? ''];
  return (
    <div
      style={{
        position: 'absolute', left: 56, top: 56, width: 640, height: 968, borderRadius: 44, overflow: 'hidden', background: C.ink,
        boxShadow: '0 40px 90px -40px rgba(20,38,46,0.65), 0 0 0 2px rgba(255,255,255,0.7), 0 0 0 5px rgba(13,108,134,0.35)',
        opacity: Math.min(1, inP * 1.5), transform: `translateX(${(1 - inP) * -40}px)`,
      }}
    >
      {seg.pieces.map(([a, b], i) => {
        const from = Math.round(acc * fps);
        const dur = Math.round((b - a) * fps) + 2;
        acc += b - a;
        return (
          <Sequence key={i} from={from} durationInFrames={dur} layout="none">
            <OffthreadVideo src={clip(seg.clip!)} startFrom={Math.round(a * fps)} muted style={fr ? {position: 'absolute', left: fr.left, top: fr.top, width: fr.w, height: fr.h, maxWidth: 'none'} : {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: FOCUS[seg.clip!] ?? '50% 28%'}} />
          </Sequence>
        );
      })}
      {(() => {
        // hold: after the last piece the card keeps the speaker's last frame (it went black before)
        const [la, lb] = seg.pieces[seg.pieces.length - 1];
        const end = Math.round(seg.pieces.reduce((s0, [x, y]) => s0 + y - x, 0) * fps);
        const lastDur = Math.round((lb - la) * fps);
        return f >= end ? (
          <Freeze frame={Math.max(0, lastDur - 1)}>
            <OffthreadVideo src={clip(seg.clip!)} startFrom={Math.round(la * fps)} muted style={fr ? {position: 'absolute', left: fr.left, top: fr.top, width: fr.w, height: fr.h, maxWidth: 'none'} : {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: FOCUS[seg.clip!] ?? '50% 28%'}} />
          </Freeze>
        ) : null;
      })()}
      {/* The same soft vignette on every speaker so the cards read as one set. */}
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 78% 62% at 50% 40%, rgba(8,14,18,0) 55%, rgba(8,14,18,0.34) 100%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 240, background: 'linear-gradient(transparent, rgba(8,14,18,0.78))'}} />
      <div style={{position: 'absolute', left: 30, top: 30, display: 'flex', alignItems: 'center', gap: 12, padding: '12px 24px 12px 14px', borderRadius: 999, background: 'rgba(13,108,134,0.92)', backdropFilter: 'blur(8px)', opacity: nameP, transform: `translateY(${(1 - nameP) * -16}px)`}}>
        <div style={{width: 14, height: 14, borderRadius: 7, background: C.glow, boxShadow: `0 0 14px ${C.glow}`}} />
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, color: '#fff'}}>{seg.who}</div>
      </div>
    </div>
  );
};

/** Name chip for voice-over segments: portrait, name and a small moving level meter. */
const VoiceChip: React.FC<{who: string}> = ({who}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - 6, fps, config: {damping: 200}}) * interpolate(f, [150, 170], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (p <= 0.01) return null;
  return (
    <div style={{position: 'absolute', right: 70, top: 46, display: 'flex', alignItems: 'center', gap: 14, padding: '10px 22px 10px 10px', borderRadius: 999, background: 'rgba(20,38,46,0.92)', opacity: p, transform: `translateY(${(1 - p) * -20}px)`, boxShadow: '0 16px 36px -18px rgba(20,38,46,0.8)'}}>
      {PORTRAIT[who] ? <Img src={img(PORTRAIT[who])} style={{width: 56, height: 56, borderRadius: 28, objectFit: 'cover', objectPosition: '50% 22%'}} /> : null}
      <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 28, color: '#fff'}}>{who}</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 4, height: 28}}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{width: 5, borderRadius: 3, background: C.glow, height: 8 + 18 * Math.abs(Math.sin(f / 4 + i * 1.3))}} />
        ))}
      </div>
    </div>
  );
};

const Captions: React.FC<{cues: Cue[]; zh?: boolean}> = ({cues, zh}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const cue = cues.find((c) => t >= c.s && t < c.e);
  if (!cue) return null;
  const words = cue.text.split(' ');
  const exact = cue.wt.length === words.length;
  const active = exact ? cue.wt.reduce((a, w, i) => (t >= w ? i : a), 0) : Math.min(words.length - 1, Math.floor(((t - cue.s) / Math.max(0.2, cue.e - cue.s - 0.12)) * words.length));
  const inP = interpolate(t - cue.s, [0, 0.12], [0, 1], {extrapolateRight: 'clamp'});
  if (zh) {
    // Chinese version: only the translated line is shown (the English version shows only English).
    return (
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 26, display: 'flex', justifyContent: 'center'}}>
        <div style={{maxWidth: 1480, padding: '14px 32px', borderRadius: 22, background: 'rgba(12,22,27,0.9)', boxShadow: '0 18px 40px -20px rgba(0,0,0,0.7)', textAlign: 'center', opacity: inP, color: '#fff', fontFamily: "'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif", fontWeight: 600, fontSize: 42, lineHeight: 1.3, letterSpacing: 1}}>{cue.zh ?? cue.text}</div>
      </div>
    );
  }
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 26, display: 'flex', justifyContent: 'center'}}>
      <div style={{maxWidth: 1480, padding: '14px 30px', borderRadius: 22, background: 'rgba(12,22,27,0.9)', boxShadow: '0 18px 40px -20px rgba(0,0,0,0.7)', textAlign: 'center', opacity: inP, transform: `translateY(${(1 - inP) * 8}px)`, fontFamily: SANS, fontWeight: 600, fontSize: cue.zh ? 34 : 40, lineHeight: 1.28}}>
        {words.map((w, i) => (
          <span key={i} style={{color: i === active ? C.glow : i < active ? '#ffffff' : 'rgba(255,255,255,0.62)'}}>
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        ))}
        {cue.zh ? <div style={{marginTop: 4, color: '#ffe9c2', fontFamily: "'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif", fontWeight: 600, fontSize: 32, lineHeight: 1.3, letterSpacing: 1}}>{cue.zh}</div> : null}
      </div>
    </div>
  );
};

const ChapterBar: React.FC<{data: Data}> = ({data}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 8, display: 'flex', gap: 4, background: 'rgba(20,38,46,0.10)'}}>
      {data.segments.map((s) => {
        const p = Math.max(0, Math.min(1, (f - s.start) / s.dur));
        return (
          <div key={s.name} style={{flex: s.dur, background: 'rgba(20,38,46,0.14)'}}>
            <div style={{width: `${p * 100}%`, height: '100%', background: `linear-gradient(90deg, ${C.teal}, ${C.glow})`}} />
          </div>
        );
      })}
    </div>
  );
};

const SceneFrame: React.FC<{box: {x: number; y: number; w: number; h: number}; children: React.ReactNode}> = ({box, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - 3, fps, config: {damping: 200}});
  return <div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 26}px)`}}>{children}</div>;
};

export const Film: React.FC<{data: Data; scenes: Record<string, React.FC<SceneProps>>; bleed?: string[]; pip?: string[]; zh?: boolean}> = ({data, scenes, bleed = [], pip = [], zh}) => (
  <AbsoluteFill style={{background: C.paper, fontFamily: SANS, color: C.ink}}>
    <FontGate />
    <Backdrop />
    {data.segments.map((seg) => {
      const Scene = scenes[seg.name];
      const inset = pip.includes(seg.name) && seg.kind === 'real';
      const split = seg.kind === 'real' && !bleed.includes(seg.name) && !inset;
      // Segments with a round speaker inset keep the bottom-right corner clear.
      const box = split ? SPLIT : inset ? {...FULL, w: 1500} : FULL;
      return (
        <Sequence key={seg.name} from={seg.start} durationInFrames={seg.dur} name={`${seg.name} ${seg.who ?? ''}`}>
          {bleed.includes(seg.name) ? (
            <Scene seg={seg} w={1920} h={1080} />
          ) : (
            <SceneFrame box={box}>
              <Scene seg={seg} w={box.w} h={box.h} />
            </SceneFrame>
          )}
          {inset ? <PipSpeaker seg={seg} /> : split ? <SpeakerCard seg={seg} /> : seg.who ? <VoiceChip who={seg.who} /> : null}
        </Sequence>
      );
    })}
    <Captions cues={data.cues} zh={zh} />
  </AbsoluteFill>
);

/** Video that holds its last usable frame instead of running past the end of the file. */
export const HeldVideo: React.FC<{name: string; ss: number; clipDur: number; freezeAt?: number; style?: React.CSSProperties}> = ({name, ss, clipDur, freezeAt, style}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const last = Math.floor((clipDur - ss) * fps) - 3;
  const lim = freezeAt === undefined ? last : Math.min(last, Math.round(freezeAt * fps));
  return (
    <Freeze frame={Math.max(0, Math.min(f, lim))}>
      <OffthreadVideo src={clip(name)} startFrom={Math.round(ss * fps)} muted style={{width: '100%', height: '100%', objectFit: 'cover', ...style}} />
    </Freeze>
  );
};

export {SERIF};
