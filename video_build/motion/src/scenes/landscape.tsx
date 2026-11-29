import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Card, Headline, SANS, SERIF, Tag} from '../lib';

// PROPOSAL for the opening: where ICTRA sits among today's options.
// Figures for the other systems are the ones cited on the project website (Problem and Evidence pages:
// Swinnen et al., Epilepsia Open 2026; Epilepsy Foundation; the site's "Where ICTRA stands" table).
// They come from other datasets and protocols and are not directly comparable with ICTRA's locked test.
// ICTRA row: results/locked_test/RESULTS.md, v02g model C (FA/24h 0.23, sensitivity 0.331, FBTC 0.774).
const ROWS = [
  {name: 'Hospital video-EEG', kind: 'Gold standard', good: 'Sees every seizure type', bad: 'Needs a hospital bed for days. Waits of months in BC.', c: C.muted},
  {name: 'Implant under the scalp', kind: 'Implanted EEG', good: 'Months of monitoring at home', bad: 'Requires surgery', c: C.acc},
  {name: 'Seizure watch', kind: 'Wrist: movement, skin', good: 'About 95% of convulsive seizures, 0.2 false alarms a day', bad: 'Seizures without convulsions are not detected', c: C.ecg},
  {name: 'Ear-EEG wearable', kind: 'Published research, 2026', good: 'Detects 73% of seizures', bad: '149 false alarms a day without a human reviewer', c: C.eeg},
];

export const Landscape: React.FC<{at?: number[]; usAt?: number}> = ({at = [20, 38, 56, 74], usAt = 120}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const on = (d: number, damping = 200) => spring({frame: f - d, fps, config: {damping}});
  const us = on(usAt, 12);
  return (
    <AbsoluteFill style={{background: C.paper, fontFamily: SANS, color: C.ink, padding: '70px 96px'}}>
      <Tag>The landscape</Tag>
      <Headline text="How seizures are monitored today" from={4} size={76} style={{marginTop: 14}} />
      <div style={{display: 'flex', gap: 22, marginTop: 40, alignItems: 'stretch'}}>
        {ROWS.map((r, i) => {
          const p = on(at[i]);
          return (
            <div key={r.name} style={{flex: 1, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 40}px)`}}>
              <Card style={{height: 560, padding: '0 0 22px', overflow: 'hidden'}}>
                <div style={{height: 12, background: r.c}} />
                <div style={{padding: '22px 24px 0'}}>
                  <div style={{fontSize: 20, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: r.c}}>{r.kind}</div>
                  <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 36, lineHeight: 1.12, marginTop: 8, height: 126}}>{r.name}</div>
                  <div style={{marginTop: 18, padding: '16px 18px', borderRadius: 18, background: 'rgba(25,158,112,0.10)', fontSize: 26, lineHeight: 1.3, fontWeight: 550, height: 150}}>{r.good}</div>
                  <div style={{marginTop: 14, padding: '16px 18px', borderRadius: 18, background: 'rgba(196,60,52,0.10)', color: C.alert, fontSize: 26, lineHeight: 1.3, fontWeight: 650, height: 150}}>{r.bad}</div>
                </div>
              </Card>
            </div>
          );
        })}
        <div style={{flex: 1.15, opacity: Math.min(1, us * 1.5), transform: `scale(${0.9 + 0.1 * us})`}}>
          <div style={{height: 560, borderRadius: 26, padding: '34px 26px', background: `linear-gradient(150deg, ${C.teal}, #0a3a48)`, color: '#fff', boxShadow: `0 0 0 ${6 + 5 * Math.sin(f / 8)}px rgba(13,108,134,0.2), 0 40px 80px -30px rgba(13,108,134,0.8)`}}>
            <div style={{fontSize: 20, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: C.glow}}>Our research prototype</div>
            <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 64, lineHeight: 1.05, marginTop: 8}}>ICTRA</div>
            <div style={{fontSize: 27, lineHeight: 1.3, fontWeight: 550, marginTop: 14}}>Four body signals, read by one learned model. No surgery, no hospital bed.</div>
            <div style={{marginTop: 20, padding: '16px 18px', borderRadius: 18, background: 'rgba(255,255,255,0.14)', fontSize: 25, lineHeight: 1.32}}>
              Locked test: <b>0.23</b> false alarms a day. Detects <b>77%</b> of convulsive seizures and <b>33%</b> of all seizures.
            </div>
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 96, right: 96, bottom: 130, fontSize: 21, lineHeight: 1.35, color: C.muted}}>
        Other systems: figures as cited on ictra.vercel.app (Swinnen et al., Epilepsia Open 2026; Epilepsy Foundation). Different datasets and protocols, not directly comparable. ICTRA: v02g, 29 unseen patients.
      </div>
    </AbsoluteFill>
  );
};

/** The same card inside the film, timed to the narration: hospital and implant first, then the watch, the ear-EEG study, and ICTRA. */
export const LandscapeScene: React.FC<{seg: {steps: {t: number}[]}}> = ({seg}) => {
  const {fps} = useVideoConfig();
  const t = (i: number) => Math.round((seg.steps[i]?.t ?? 0) * fps);
  return <Landscape at={[6, 40, t(1), t(2)]} usAt={t(3)} />;
};