import React from 'react';
import {Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {HeldVideo} from '../Film';
import {Arrow, BigIdea, C, Card, CountUp, Headline, Layer, ModelChip, Note, Pill, Rise, SANS, SERIF, SceneProps, Tag, Trace, clip, img, useSteps} from '../lib';
import missed from '../data/missed.json';

// Numbers on these scenes: docs/PLAN.md (125 patients, 11,626 h), src/ictra_lib.py (4 s window, 2 s step),
// docs/PREREGISTRATION.md (threshold 0.989742, 3 of 5), results/ITERATION_LOG.md (versions, v03 decision),
// results/locked_test/RESULTS.md (causal F1 change, seizures under 15 s).

const Screen: React.FC<{style?: React.CSSProperties; children: React.ReactNode; label?: string}> = ({style, children, label}) => (
  <div style={{borderRadius: 28, overflow: 'hidden', background: '#0b1318', boxShadow: '0 40px 90px -40px rgba(20,38,46,0.75), 0 0 0 2px rgba(20,38,46,0.9)', position: 'relative', ...style}}>
    {children}
    {label ? (
      <div style={{position: 'absolute', left: 18, top: 18, padding: '8px 16px', borderRadius: 999, background: 'rgba(12,22,27,0.82)', color: '#fff', fontFamily: SANS, fontWeight: 650, fontSize: 21}}>{label}</div>
    ) : null}
  </div>
);

const Chain: React.FC<{items: [string, string][]; p: (i: number) => number; hi?: number; style?: React.CSSProperties}> = ({items, p, hi, style}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 10, ...style}}>
    {items.map(([h, t], i) => (
      <React.Fragment key={h}>
        <Rise p={p(i)} style={{flex: 1}}>
          <Card accent={C.teal} style={{padding: '20px 18px', textAlign: 'center', height: 132, background: hi === i ? C.teal : undefined}}>
            <div style={{fontSize: 29, fontWeight: 700, lineHeight: 1.15, color: hi === i ? '#fff' : C.ink}}>{h}</div>
            <div style={{fontSize: 21, color: hi === i ? 'rgba(255,255,255,0.8)' : C.muted, marginTop: 8}}>{t}</div>
          </Card>
        </Rise>
        {i < items.length - 1 ? <Arrow p={p(i + 1)} /> : null}
      </React.Fragment>
    ))}
  </div>
);

export const D1: React.FC<SceneProps> = ({seg, w}) => {
  const s = useSteps(seg.steps);
  const f = useCurrentFrame();
  return (
    <>
      <Tag p={s.on(0)}>Hardware prototype</Tag>
      <Headline text="A fist clench, live on screen" from={4} size={60} style={{marginTop: 14}} />
      <Screen style={{position: 'absolute', top: 150, left: 0, width: w, height: 590}} label="Our bench setup">
        <HeldVideo name="hardware.mp4" ss={seg.steps[0].ss ?? 1} clipDur={28.9} />
        <div style={{position: 'absolute', right: 20, top: 18, display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', borderRadius: 999, background: 'rgba(25,158,112,0.92)', color: '#fff', fontWeight: 700, fontSize: 21}}>
          <div style={{width: 12, height: 12, borderRadius: 6, background: '#fff', opacity: 0.5 + 0.5 * Math.sin(f / 5)}} />
          EMG
        </div>
      </Screen>
      <Rise p={s.on(0, 40)} style={{position: 'absolute', top: 752, left: 0}}>
        <Pill size={22} filled={false} color={C.emg}>A healthy volunteer's voluntary fist clench, not a seizure. Consenting healthy volunteers only, never patients.</Pill>
      </Rise>
    </>
  );
};

export const D2: React.FC<SceneProps> = ({seg, w}) => {
  const s = useSteps(seg.steps);
  const vw = 760;
  return (
    <>
      <Tag p={s.on(0)}>Hardware and software</Tag>
      <Headline text="From electrode to screen" from={4} size={70} style={{marginTop: 14}} />
      <Screen style={{position: 'absolute', top: 170, left: 0, width: vw, height: 570}} label="Our bench setup">
        <HeldVideo name="hardware.mp4" ss={seg.steps[0].ss ?? 10.5} clipDur={28.9} />
      </Screen>
      <div style={{position: 'absolute', top: 170, left: vw + 40, width: w - vw - 40}}>
        <Chain items={[['Electrodes', 'adhesive, skin contact'], ['Acquisition board', 'commercial'], ['Arduino', 'microcontroller']]} p={(i) => s.on(0, 14 + i * 9)} />
        <Rise p={s.on(0, 46)} style={{marginTop: 18}}>
          <Card accent={C.teal} style={{padding: '22px 30px', background: `rgba(13,108,134,${s.on(1)})`}}>
            <div style={{fontSize: 34, fontWeight: 700, color: s.on(1) > 0.5 ? '#fff' : C.ink}}>Firmware and software: written by us</div>
            <div style={{fontSize: 26, marginTop: 6, color: s.on(1) > 0.5 ? 'rgba(255,255,255,0.82)' : C.muted}}>plus procedures to test the signal pathway</div>
          </Card>
        </Rise>
        {/* v3: what runs today and what is next (plan: docs/PLAN.md step 7; detection results come from SeizeIT2). */}
        <Rise p={s.on(2)} style={{marginTop: 18}}>
          <Card style={{padding: '14px 22px'}}>
            <div style={{fontSize: 19, fontWeight: 700, letterSpacing: 1, color: C.muted}}>THE WHOLE SYSTEM: WHAT EXISTS TODAY</div>
            {[
              ['Bench acquisition (our firmware and software)', 'built, live EMG shown', C.teal],
              ['Shared feature code: 4 s windows, 44 features', 'built', C.teal],
              ['Gradient-boosted trees (XGBoost, 3 seeds of 400 trees, averaged)', 'built, tested', C.teal],
              ['Alert rule: 3 of the last 5 windows', 'built, tested', C.teal],
              ['Caregiver app', 'mock-up', C.ecg],
            ].map(([lab, st, c], k) => (
              <Rise key={lab} p={s.on(2, 6 + k * 7)} dx={16} dy={0} style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 8}}>
                <div style={{flex: 1, fontSize: 22, fontWeight: 600}}>{lab}</div>
                <div style={{padding: '3px 12px', borderRadius: 999, border: `2px solid ${c}`, color: c, fontSize: 17, fontWeight: 700, whiteSpace: 'nowrap'}}>{st}</div>
              </Rise>
            ))}
            <div style={{fontSize: 19, color: C.ink, marginTop: 10, lineHeight: 1.3, opacity: s.on(2, 45)}}>Runs today: recorded clinical signals (SeizeIT2) replayed through the real-time model. Next: live signals from our hardware into the model.</div>
          </Card>
        </Rise>
      </div>
      <Note>Video: our bench prototype, live EMG recording.</Note>
    </>
  );
};

export const D3: React.FC<SceneProps> = ({seg, w}) => {
  const s = useSteps(seg.steps);
  const f = useCurrentFrame();
  const unit = (w - 60) / 16; // px per second of the illustrated strip
  const hop = Math.floor(Math.max(0, s.since(1)) / 24);
  const wx = 30 + ((hop * 2) % 12) * unit;
  const lit = [0, 1, 1, 0, 1];
  return (
    <>
      <Tag p={s.on(0)}>Pipeline</Tag>
      <BigIdea n={2} name="Representation and Reasoning" p={s.on(0, 24)} />
      <div style={{display: 'flex', alignItems: 'center', gap: 30, marginTop: 14}}>
        <CountUp to={11626} p={s.on(0, 6, 70)} style={{fontSize: 130, lineHeight: 1, color: C.teal}} />
        <div style={{fontSize: 32, fontWeight: 600, lineHeight: 1.3}}>
          hours of clinical recordings
          <br />
          <span style={{color: C.muted}}>from 125 patients (SeizeIT2)</span>
          {/* data/raw/ds005873/README: written informed consent; UZ Leuven ethics committee approved the study and the anonymised sharing. */}
          <div style={{fontSize: 22, fontWeight: 600, color: C.ink, marginTop: 6}}>96 patients to build the model, 29 kept back for the final test</div>
          <div style={{fontSize: 21, fontWeight: 600, color: C.emg, marginTop: 2}}>Shared de-identified, with written consent and ethics approval</div>
        </div>
      </div>
      <Rise p={s.on(1)} style={{marginTop: 22}}>
        <Card style={{padding: '16px 30px 22px', position: 'relative'}}>
          <div style={{fontSize: 28, fontWeight: 700}}>4-second windows, advancing every 2 seconds</div>
          <div style={{position: 'relative', height: 96, marginTop: 8}}>
            <Trace kind="eeg" color={C.eeg} w={w - 60} h={90} speed={0.4} />
            <div style={{position: 'absolute', left: wx - 30, top: -4, width: 4 * unit, height: 98, borderRadius: 14, border: `4px solid ${C.teal}`, background: 'rgba(13,108,134,0.10)'}} />
            <div style={{position: 'absolute', left: wx - 30, top: 100, width: 4 * unit, textAlign: 'center', fontSize: 20, fontWeight: 700, color: C.teal}}>4 s</div>
          </div>
        </Card>
      </Rise>
      {/* 44 inputs per window (EEG 28, ECG 8, EMG 4, movement 4: model meta columns); XGBoost, 400 trees (src/04_train_ablation.py);
          labels: clinician-annotated seizures, negatives are SeizeIT2's own seizure-free hours (CLAUDE.md, EVALUATION_PROTOCOL). */}
      <Chain style={{marginTop: 30}} items={[['44 features', 'e.g. line length, power, heart-rate rise, jerk'], ['Gradient-boosted trees', 'XGBoost, 3 seeds averaged'], ['Probability', 'of a seizure']]} p={(i) => s.on(2, i * 9)} />
      <Rise p={s.on(2, 30)} style={{marginTop: 12, fontSize: 23, fontWeight: 600, color: C.muted}}>
        Why trees: 44 table-like inputs, trains without a GPU, and shows which signal it used. Labels: seizures marked by clinicians, and each patient's own seizure-free hours.
      </Rise>
      <Rise p={s.on(3)} style={{marginTop: 16, display: 'flex', alignItems: 'center', gap: 22}}>
        <div style={{fontSize: 28, fontWeight: 700, width: 330, lineHeight: 1.25}}>Alert rule: 3 of the last 5 windows above the threshold</div>
        {lit.map((on, k) => {
          const p = s.pop(3, 10 + k * 9);
          return <div key={k} style={{width: 70, height: 70, borderRadius: 16, border: `3px solid ${on ? C.alert : C.rule}`, background: on ? C.alert : '#fff', transform: `scale(${p})`}} />;
        })}
        <Arrow color={C.alert} p={s.on(3, 58)} />
        <Rise p={s.pop(3, 64)} dy={0}>
          <Pill color={C.alert} size={34} style={{boxShadow: `0 0 0 ${6 + 5 * Math.sin(f / 5)}px rgba(196,60,52,0.18)`}}>ALERT</Pill>
        </Rise>
      </Rise>
      {/* data/catalog: 702 training seizures = 11.64 h of 8,714.8 dev hours (0.134%); tau maximises inner-CV F1 (ITERATION_LOG). */}
      <Rise p={s.on(3, 70)} style={{marginTop: 12, fontSize: 23, fontWeight: 600, color: C.ink, lineHeight: 1.3}}>
        Threshold chosen on training patients for the best F1. Seizures fill only 0.13% of the 8,715 training hours (11.6 h), so the best threshold sits near 1.
      </Rise>
      <Note>Trace is an illustration, not a recording.</Note>
    </>
  );
};

/** Full-frame sub-070 replay. Slow push toward the probability panel, held on the ALARM +28 s moment. */
export const D4: React.FC<SceneProps> = ({seg}) => {
  const s = useSteps(seg.steps);
  const f = useCurrentFrame();
  const st = seg.steps[0];
  const fz = Math.round((st.freeze ?? 16) * s.fps);
  const zoom = interpolate(f, [fz - 60, fz + 10], [1, 1.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // The alarm fires at video time 29.7 s (checked on extracted frames); the callout appears then and stays.
  const alarmF = Math.round((29.7 - (st.ss ?? 0)) * s.fps) + 6;
  const held = interpolate(f, [alarmF, alarmF + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', inset: 0, background: '#0b1318', overflow: 'hidden'}}>
      {/* v2: the replay sits at 86% so the captions no longer cover its probability panel; its technical header
          (version, library hash, tau) is covered by a plain-language one. The recording clock on the right stays. */}
      <div style={{position: 'absolute', left: (1920 - (1651 + 269 * (zoom - 1) / 0.3)) / 2, top: 0, width: 1651 + 269 * (zoom - 1) / 0.3, height: 929 + 151 * (zoom - 1) / 0.3, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '50% 92%'}}>
          <HeldVideo name={st.vid!} ss={st.ss ?? 0} clipDur={55.8} freezeAt={st.freeze} />
        </div>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1651 * 0.78, height: 116, background: '#0b1318', opacity: Math.max(0, 1 - (zoom - 1) / 0.15), display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 36}}>
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, color: '#fff'}}>Replay: a recorded seizure, run through our real-time model</div>
          <div style={{fontFamily: SANS, fontSize: 20, color: 'rgba(255,255,255,0.72)', marginTop: 4}}>Out-of-fold patient: held out by cross-validation, never in this model's training data. Alert: 3 of the last 5 windows above the threshold. Not live acquisition.</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 140, display: 'flex', justifyContent: 'center', opacity: held, transform: `scale(${0.9 + 0.1 * held})`}}>
        <Pill size={44} color={C.alert} style={{padding: '22px 44px', boxShadow: `0 0 0 ${10 + 8 * Math.sin(f / 5)}px rgba(196,60,52,0.22), 0 30px 60px -20px rgba(196,60,52,0.8)`}}>Alert raised 28 seconds after seizure onset</Pill>
      </div>
    </div>
  );
};

/** The missed focal non-motor seizure, drawn from the saved held-out model output (data/missed.json: v11 causal model C,
 *  fold 4, which never trained on this patient). Replaces the screen recording, whose crop clipped labels and had no
 *  y-axis. Trade-off numbers: results/locked_test/operating_curve_points_all.csv, v11 model C, focal_nonmotor,
 *  sensitivity at FA/24h budgets 1 and 10 (threshold swept on the test set: a curve, not a deployable setting). */
export const D5: React.FC<SceneProps> = ({seg, w}) => {
  const s = useSteps(seg.steps);
  const f = useCurrentFrame();
  const M = missed as {t: number[]; p: number[]; thr: number; k: number; n: number; duration: number; peak: number; peak_t: number};
  const cw = w, ch = 430;
  const L0 = 70, R0 = 24, T0 = 50, B0 = 50;
  const pw = cw - L0 - R0, ph = ch - T0 - B0;
  const t0 = -40, t1 = 70;
  const X = (t: number) => L0 + ((t - t0) / (t1 - t0)) * pw;
  const Y = (p: number) => T0 + (1 - p) * ph;
  // the line draws in over the first 6 s, as if the recording were playing
  const reveal = interpolate(f, [12, 12 + 6 * s.fps], [t0, t1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pts = M.t.map((t, i) => [t, M.p[i]] as const).filter(([t]) => t <= reveal);
  const path = pts.map(([t, p], i) => `${i ? 'L' : 'M'} ${X(t).toFixed(1)} ${Y(p).toFixed(1)}`).join(' ');
  const peakP = s.pop(1);
  const trade = s.on(2);
  return (
    <>
      <Tag p={s.on(0)} color={C.alert}>A seizure the model missed</Tag>
      <ModelChip kind="realtime" p={s.on(0, 10)} />
      <Headline text="34-second focal seizure, no convulsions" from={4} size={50} style={{marginTop: 14}} />
      <Rise p={s.on(0, 6)} style={{position: 'absolute', top: 140, left: 0}}>
        <Card style={{width: cw, height: ch, padding: 0, position: 'relative', overflow: 'hidden'}}>
          <svg width={cw} height={ch} style={{position: 'absolute', left: 0, top: 0}}>
            {/* seizure, as annotated by a clinician (the model never sees this) */}
            <rect x={X(0)} y={T0} width={X(M.duration) - X(0)} height={ph} fill="rgba(196,60,52,0.10)" />
            <text x={X(0) + 10} y={T0 + ph - 12} fontFamily={SANS} fontSize={19} fontWeight={700} fill={C.alert}>seizure (clinician's annotation)</text>
            {[0, 0.25, 0.5, 0.75, 1].map((v) => (
              <g key={v}>
                <line x1={L0} x2={L0 + pw} y1={Y(v)} y2={Y(v)} stroke="rgba(20,38,46,0.08)" strokeWidth={1.5} />
                <text x={L0 - 12} y={Y(v) + 7} textAnchor="end" fontFamily={SANS} fontSize={19} fill={C.muted}>{v.toFixed(2)}</text>
              </g>
            ))}
            {[-30, -15, 0, 15, 30, 45, 60].map((t) => (
              <text key={t} x={X(t)} y={T0 + ph + 30} textAnchor="middle" fontFamily={SANS} fontSize={19} fill={C.muted}>{t > 0 ? `+${t}` : t} s</text>
            ))}
            {/* alert threshold */}
            <line x1={L0} x2={L0 + pw} y1={Y(M.thr)} y2={Y(M.thr)} stroke={C.alert} strokeWidth={3} strokeDasharray="12 9" />
            <path d={path} fill="none" stroke={C.teal} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
            {pts.length ? <circle cx={X(pts[pts.length - 1][0])} cy={Y(pts[pts.length - 1][1])} r={7} fill={C.teal} /> : null}
            {/* highest output during the seizure */}
            <g opacity={Math.min(1, peakP * 1.4)}>
              <circle cx={X(M.peak_t)} cy={Y(M.peak)} r={11 + 3 * Math.sin(f / 6)} fill="none" stroke={C.ink} strokeWidth={3} />
            </g>
          </svg>
          <div style={{position: 'absolute', right: R0 + 6, top: Y(M.thr) + 8, fontFamily: SANS, fontSize: 22, fontWeight: 700, color: C.alert, background: 'rgba(255,255,255,0.9)', padding: '2px 8px', borderRadius: 8}}>
            alert threshold of this fold's model: {M.thr.toFixed(3)}
          </div>
          <div style={{position: 'absolute', left: X(M.peak_t) - 150, top: Y(M.peak) + 20, opacity: Math.min(1, peakP * 1.4), transform: `scale(${0.8 + 0.2 * peakP})`, fontFamily: SANS, fontSize: 24, fontWeight: 800, color: C.ink, background: '#fff', border: `2px solid ${C.ink}`, padding: '4px 12px', borderRadius: 12}}>
            highest: {M.peak.toFixed(3)}
          </div>
          <div style={{position: 'absolute', left: 16, top: 12, fontFamily: SANS, fontSize: 17, fontWeight: 700, letterSpacing: 1, color: C.muted}}>MODEL OUTPUT PER 4-SECOND WINDOW. HELD-OUT DEVELOPMENT PATIENT</div>
        </Card>
      </Rise>
      <Rise p={s.on(1, 10)} style={{position: 'absolute', top: 140 + ch + 18, left: 0}}>
        <Pill color={C.alert} size={26}>Close, but never above the line: no alert ({M.k} of the last {M.n} windows must cross it)</Pill>
      </Rise>
      <Rise p={trade} style={{position: 'absolute', top: 140 + ch + 92, left: 0, width: cw}}>
        <Card accent={C.acc} style={{padding: '14px 26px'}}>
          <div style={{fontSize: 21, fontWeight: 700, letterSpacing: 1, color: C.muted}}>THE TRADE-OFF ON OUR LOCKED TEST: FOCAL NON-MOTOR SEIZURES, PER PATIENT</div>
          {[['Up to 1 false alarm a day', 21], ['Up to 10 false alarms a day', 47]].map(([lab, v], i) => {
            const p = s.on(2, 8 + i * 10, 60);
            return (
              <div key={lab as string} style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 8}}>
                <div style={{width: 360, fontSize: 25, fontWeight: 600}}>{lab}</div>
                <div style={{flex: 1, height: 20, borderRadius: 10, background: 'rgba(20,38,46,0.10)', overflow: 'hidden'}}>
                  <div style={{width: `${(v as number) * p}%`, height: '100%', borderRadius: 10, background: C.acc}} />
                </div>
                <div style={{width: 150, textAlign: 'right', fontSize: 25, fontWeight: 700, color: C.acc}}>{Math.round((v as number) * p)}% caught</div>
              </div>
            );
          })}
        </Card>
      </Rise>
      <Note>Held-out output of the real-time model (this patient was never in its training data). The trade-off curve was drawn after the test and was not used to set the threshold.</Note>
    </>
  );
};

// In the order they were run (results/ITERATION_LOG.md headings, 17 to 21 Oct 2026). Names follow the written plan,
// which is why v03 ran before v02.
const VERSIONS: [string, string, string, string, string][] = [
  ['v01', 'Baseline', 'Baseline', C.teal, '17 Oct'],
  ['v03', 'Threshold stability', 'Rejected', C.alert, '17 Oct'],
  ['v02', 'All recording hours', 'Kept', C.teal, '18 Oct'],
  ['v03b', 'Sensitivity floor', 'Rejected', C.alert, '18 Oct'],
  ['v02g', 'Threshold-search fix', 'Final offline', C.acc, '21 Oct'],
  ['v11', 'Real-time rebuild', 'Final real-time', C.teal, '21 Oct'],
];

export const D6: React.FC<SceneProps> = ({seg}) => {
  const s = useSteps(seg.steps);
  return (
    <>
      <Tag p={s.on(0)}>Iteration</Tag>
      <Headline text="6 versions, 780 model fits, one change at a time" from={4} size={50} style={{marginTop: 14}} />
      <Rise p={s.on(0, 12)} style={{fontSize: 22, color: C.muted, marginTop: 2}}>6 runs: a baseline, 3 changes (2 rejected), 1 correction, 1 real-time rebuild. 57 h = wall-clock time of the 780 fits.</Rise>
      {/* Real screenshot of our training dashboard, as published on the project website (Engineering page). */}
      <Rise p={s.on(1)} style={{position: 'absolute', top: 150, left: 680, width: 424}}>
        <div style={{height: 400, borderRadius: 22, overflow: 'hidden', background: '#0b1318', boxShadow: '0 30px 60px -30px rgba(20,38,46,0.8)'}}>
          <Img src={staticFile('img/figs/lab-training-jobs-20261018.jpg')} style={{width: '150%', display: 'block', marginLeft: '-8%'}} />
        </div>
        <div style={{fontSize: 19, color: C.muted, marginTop: 8}}>ICTRA Lab: our live training dashboard (real screenshot, night of 17 to 18 Oct 2026). One cell per model, fold and seed.</div>
      </Rise>
      <div style={{position: 'relative', marginTop: 56, width: 660}}>
        <div style={{position: 'absolute', left: 21, top: 22, width: 5, height: 5 * 80 * s.on(0, 16, 90), background: `linear-gradient(${C.teal}, ${C.acc})`, borderRadius: 3}} />
        <div style={{position: 'absolute', left: 0, top: -34, fontSize: 21, fontWeight: 700, letterSpacing: 1, color: C.muted, opacity: s.on(0, 10)}}>IN THE ORDER WE RAN THEM</div>
        {VERSIONS.map(([v, what, dec, col, date], i) => {
          const p = s.pop(0, 14 + i * 13);
          return (
            <div key={v} style={{display: 'flex', alignItems: 'center', height: 80, gap: 18, opacity: Math.min(1, p * 1.6)}}>
              <div style={{width: 46, height: 46, borderRadius: 23, background: col, transform: `scale(${p})`, boxShadow: `0 10px 22px -10px ${col}`, zIndex: 1, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 800}}>{i + 1}</div>
              <div style={{width: 64, fontSize: 18, fontWeight: 600, color: C.muted}}>{date}</div>
              <div style={{flex: 1}}>
                <div style={{fontSize: 25, fontWeight: 650, whiteSpace: 'nowrap'}}>{what}</div>
                <div style={{fontSize: 16, color: C.muted}}>{v}</div>
              </div>
              <Pill color={col} size={19} filled={dec === 'Rejected'}>{dec}</Pill>
            </div>
          );
        })}
      </div>
      <Rise p={s.on(1)} style={{marginTop: 18, fontSize: 30, fontWeight: 650, color: C.teal}}>Each change and its accept or reject rule written down before the run.</Rise>
      <Rise p={s.on(2)} style={{marginTop: 8, fontSize: 30, fontWeight: 650, color: C.teal}}>Judged by a rule fixed in advance, not by the highest score: two rejected.</Rise>
    </>
  );
};

const MetricRow: React.FC<{label: string; value: string; verdict: string; color: string; p: number; shake?: number}> = ({label, value, verdict, color, p, shake = 0}) => (
  <Rise p={p} dx={40} dy={0} style={{marginTop: 16, transform: undefined}}>
    <Card accent={color} style={{padding: '18px 30px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', transform: `translateX(${shake}px)`, borderWidth: color === C.alert ? 4 : 2}}>
      <div>
        <div style={{fontSize: 36, fontWeight: 700}}>{label}</div>
        <div style={{fontSize: 25, fontWeight: 600, color, marginTop: 4}}>{verdict}</div>
      </div>
      <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 62, color}}>{value}</div>
    </Card>
  </Rise>
);

export const D7: React.FC<SceneProps> = ({seg}) => {
  const s = useSteps(seg.steps);
  const sh = s.since(1) > 0 && s.since(1) < 20 ? Math.sin(s.since(1) * 1.9) * (20 - s.since(1)) * 0.6 : 0;
  const stamp = s.pop(2);
  return (
    <>
      <Tag p={s.on(0)}>Example: run 2</Tag>
      <Headline text="Better F1, fewer false alarms, still rejected" from={4} size={54} style={{marginTop: 14}} />
      {/* ITERATION_LOG v03 vs v01 (C xgb): dF1 +0.061; FA/24h 9.67 -> 4.48; sensitivity 0.442 -> 0.379; cap -0.02. */}
      <MetricRow label="F1 score" value="+0.061" verdict="improved" color={C.emg} p={s.on(0, 20)} />
      <MetricRow label="False alarms per 24 h" value="9.67 to 4.48" verdict="improved" color={C.emg} p={s.on(0, 34)} />
      <MetricRow label="Sensitivity" value="0.442 to 0.379" verdict="more seizures missed (limit: −0.02)" color={C.alert} p={s.on(1)} shake={sh} />
      <div style={{marginTop: 20, opacity: Math.min(1, stamp * 2), transform: `scale(${1.6 - 0.6 * stamp}) rotate(${-4 * stamp}deg)`, transformOrigin: '20% 50%'}}>
        <Pill color={C.alert} size={40} style={{borderRadius: 16, letterSpacing: 2}}>REJECTED: detecting seizures comes first</Pill>
      </div>
      <Rise p={s.on(3)} style={{marginTop: 22, fontSize: 28, fontWeight: 550, lineHeight: 1.35}}>
        Later we corrected an error in the threshold search (run 5) and repeated the evaluation.
      </Rise>
      <Note style={{bottom: 40}}>Development folds, four-signal model, run 2 vs run 1. These early runs scored only recordings with seizures (2,288 h). Same scoring as the test: development 1.47 false alarms a day and 40% of seizures per patient; locked test 0.23 and 33%. Fewer false alarms came with fewer seizures caught.</Note>
    </>
  );
};

export const D8: React.FC<SceneProps> = ({seg, w}) => {
  const s = useSteps(seg.steps);
  const press = s.since(1) > 70 && s.since(1) < 84 ? 0.96 : 1;
  const alertP = s.on(1);
  const acked = s.on(1, 80);
  const log = s.on(2);
  return (
    <>
      <Tag p={s.on(0)}>Caregiver app</Tag>
      <BigIdea n={4} name="Natural Interaction" p={s.on(0, 24)} line="A plain-language alert the caregiver can answer: Acknowledge or This was not a seizure" />
      <Headline text="Design prototype" from={4} size={58} style={{marginTop: 14}} />
      <div style={{position: 'absolute', top: 150, left: 10, width: 400, height: 680, borderRadius: 60, background: C.ink, boxShadow: '0 50px 90px -40px rgba(20,38,46,0.8)', padding: 14}}>
        <div style={{width: '100%', height: '100%', borderRadius: 46, background: C.paper, overflow: 'hidden', position: 'relative', padding: '34px 26px'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
            <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 34}}>ICTRA</div>
            <div style={{fontSize: 19, fontWeight: 700, color: C.emg}}>monitoring</div>
          </div>
          <div style={{opacity: 1 - log}}>
            {[['eeg', C.eeg], ['ecg', C.ecg], ['emg', C.emg], ['acc', C.acc]].map(([k, c]) => (
              <div key={k} style={{marginTop: 10}}>
                <Trace kind={k} color={c} w={320} h={38} stroke={2.5} glow={false} />
              </div>
            ))}
            <div style={{position: 'absolute', left: 22, right: 22, top: 290 + (1 - alertP) * 360, borderRadius: 26, background: '#fff', border: `3px solid ${C.alert}`, padding: '18px 20px', boxShadow: '0 24px 40px -20px rgba(196,60,52,0.6)'}}>
              <div style={{fontSize: 27, fontWeight: 800, color: C.alert}}>Possible seizure</div>
              <div style={{fontSize: 20, color: C.muted, marginTop: 2}}>02:14, alert sent</div>
              <div style={{marginTop: 14, padding: '12px 0', borderRadius: 16, background: C.teal, color: '#fff', textAlign: 'center', fontSize: 22, fontWeight: 700, transform: `scale(${press})`}}>Acknowledge</div>
              <div style={{marginTop: 10, padding: '10px 0', borderRadius: 16, border: `3px solid ${C.teal}`, color: C.teal, textAlign: 'center', fontSize: 22, fontWeight: 700}}>This was not a seizure</div>
              <div style={{marginTop: 10, fontSize: 21, fontWeight: 700, color: C.emg, opacity: acked}}>Acknowledged 02:15</div>
            </div>
          </div>
          <div style={{position: 'absolute', left: 22, right: 22, top: 100, opacity: log}}>
            <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 30}}>Tonight's log</div>
            <div style={{marginTop: 14, padding: '14px 16px', borderRadius: 18, background: '#fff', border: '2px solid rgba(20,38,46,0.12)'}}>
              <div style={{fontSize: 21, fontWeight: 700}}>02:14 Possible seizure</div>
              <div style={{fontSize: 19, color: C.emg, fontWeight: 700, marginTop: 4}}>acknowledged</div>
            </div>
          </div>
          <div style={{position: 'absolute', left: 22, right: 22, bottom: 24, padding: '12px 0', borderRadius: 14, background: '#fdf0e4', color: C.ecg, textAlign: 'center', fontSize: 18, fontWeight: 700, opacity: log}}>No alert is not a guarantee</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 160, left: 460, width: w - 460}}>
        {[
          ["Alert sent to the caregiver's phone, with a sound that repeats until answered (planned)", s.on(1)],
          ['Caregiver checks on the person, then taps Acknowledge or This was not a seizure', s.on(1, 60)],
          ['Answers saved in a log for the doctor, and false alarms flagged for review (planned)', s.pop(2)],
        ].map(([txt, q], k) => (
          <Rise key={k} p={q as number} style={{marginTop: k ? 14 : 0}}>
            <Card style={{padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 18}}>
              <div style={{width: 46, height: 46, borderRadius: 23, background: C.teal, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 800, flex: 'none'}}>{k + 1}</div>
              <div style={{fontSize: 27, fontWeight: 650, lineHeight: 1.25}}>{txt as string}</div>
            </Card>
          </Rise>
        ))}
        <Rise p={s.pop(2, 12)} style={{marginTop: 16}}>
          <Card accent={C.ecg} style={{padding: '18px 24px', background: '#fdf0e4'}}>
            <div style={{fontSize: 30, fontWeight: 750, lineHeight: 1.25, color: C.ecg}}>No alert does not necessarily mean no seizure occurred.</div>
          </Card>
        </Rise>
        {/* CDC, Seizure First Aid: call 911 if a seizure lasts longer than 5 minutes. */}
        <Rise p={s.on(2, 30)} style={{marginTop: 10, fontSize: 22, color: C.muted}}>Seizure first aid: call emergency services if a seizure lasts longer than 5 minutes (CDC, Seizure First Aid).</Rise>
      </div>
      <Note>Mock-up drawn for this video. Not a working app.</Note>
    </>
  );
};

const Polaroid: React.FC<{src: string; rot: number; p: number; style?: React.CSSProperties; pos?: string}> = ({src, rot, p, style, pos = '50% 25%'}) => (
  <div style={{position: 'absolute', padding: 12, paddingBottom: 12, background: '#fff', borderRadius: 14, boxShadow: '0 30px 60px -28px rgba(20,38,46,0.7)', transform: `rotate(${rot * p}deg) scale(${0.85 + 0.15 * p})`, opacity: Math.min(1, p * 1.5), ...style}}>
    <Img src={clip(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, borderRadius: 8, display: 'block'}} />
  </div>
);

export const D9: React.FC<SceneProps> = ({seg, w}) => {
  const s = useSteps(seg.steps);
  const b = s.on(2);
  return (
    <>
      <Layer p={1 - b}>
        <Tag color={C.alert}>Limits</Tag>
        <Headline text="What does not work yet" from={4} size={62} style={{marginTop: 14}} />
        <Rise p={s.on(0, 16)} style={{marginTop: 26}}>
          <Card accent={C.alert} style={{padding: '22px 32px', display: 'flex', alignItems: 'center', gap: 34}}>
            <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 110, color: C.alert, lineHeight: 1}}>−0.07</div>
            {/* RESULTS.md: offline v02g C F1 0.337; causal v11 C F1 0.264, sensitivity 0.348, FA/24h 0.99 (frozen tau, per patient). */}
            <div>
              <div style={{fontSize: 31, fontWeight: 600, lineHeight: 1.25}}>F1 when each window may use only past data, as a real-time device must (0.337 to 0.264)</div>
              <div style={{fontSize: 24, color: C.muted, marginTop: 6}}>Real-time trade-off: 2 more convulsive seizures caught (20 vs 18 of 22), at about 4 times the false alarms (0.99 vs 0.23 a day).</div>
            </div>
          </Card>
        </Rise>
        <Rise p={s.on(0, 70)} style={{marginTop: 20}}>
          <Card accent={C.alert} style={{padding: '22px 32px', display: 'flex', alignItems: 'center', gap: 34}}>
            <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 110, color: C.alert, lineHeight: 1, whiteSpace: 'nowrap'}}>0 of 45</div>
            <div style={{fontSize: 32, fontWeight: 600, lineHeight: 1.3}}>seizures shorter than 15 s detected by the four-signal model (locked test)</div>
          </Card>
        </Rise>
        <Rise p={s.pop(1)} style={{marginTop: 26}}>
          <Pill size={32}>Documented alongside the results</Pill>
        </Rise>
      </Layer>
      <Layer p={b}>
        <Tag>Open research</Tag>
        <Headline text="Shared in person and online" from={s.start(2) + 4} size={58} style={{marginTop: 14}} />
        <Polaroid src="abf2ee0c5486d8f98ee8a9c975ffc520.jpg" rot={-3} p={s.pop(2, 8)} style={{left: 10, top: 150, width: 500, height: 420}} />
        <Polaroid src="ae40a2fdb6128d52c63261ccdec9db39.jpg" rot={2.5} p={s.pop(2, 16)} style={{left: w - 540, top: 170, width: 520, height: 420}} pos="50% 30%" />
        <Rise p={s.on(2, 20)} style={{position: 'absolute', left: 0, right: 0, top: 594, textAlign: 'center', fontSize: 22, fontWeight: 600, color: C.muted}}>
          Presenting ICTRA in person: on Parliament Hill in Ottawa, and in our own community
        </Rise>
        <div style={{position: 'absolute', left: 0, top: 630, right: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
          <Rise p={s.on(2, 24)}>
            <div style={{fontSize: 64, fontWeight: 800, color: C.teal}}>ictra.vercel.app</div>
            <div style={{fontSize: 30, fontWeight: 550, marginTop: 4}}>Others can examine our work and build on it.</div>
            <div style={{fontSize: 24, color: C.muted, marginTop: 6}}>Research prototype. Not a medical device.</div>
          </Rise>
          <Rise p={s.pop(2, 30)} dy={0} style={{padding: 12, background: '#fff', borderRadius: 22, boxShadow: '0 24px 50px -26px rgba(20,38,46,0.7)'}}>
            <Img src={img('qr.png')} style={{width: 190, height: 190, display: 'block'}} />
          </Rise>
        </div>
      </Layer>
    </>
  );
};


/** Silent recap before the closing card: what the pre-registered locked test showed, including what did not hold. */
export const Glance: React.FC<SceneProps> = () => {
  const f = useCurrentFrame();
  const on = (d: number) => Math.min(1, Math.max(0, (f - d) / 12));
  // results/locked_test/RESULTS.md, v02g lineage, all seizures of the pre-registered set.
  const rows: [string, string, string, string][] = [
    ['H1', 'HELD', 'Four signals cut false alarms from 0.86 to 0.04 per day at the same detection rate', C.emg],
    ['H4', 'HELD', 'The learned model beats the best hand-written rule: F1 0.337 against 0.055', C.emg],
    ['H2', 'NOT HELD', 'Adding ECG did not clearly improve focal non-motor detection (+0.083, interval reaches 0)', C.alert],
    ['H3a', 'NOT HELD', 'EEG did not consistently change before heart rate, muscle and movement', C.alert],
  ];
  return (
    <>
      <Tag>Locked test, run once</Tag>
      <Headline text="What held up, and what did not" from={2} size={70} style={{marginTop: 14}} />
      <div style={{display: 'flex', gap: 20, marginTop: 24}}>
        {[['29', 'unseen patients'], ['181', 'seizures'], ['2,906', 'hours'], ['77%', 'of convulsive seizures detected'], ['0.23', 'false alarms per day']].map(([n, l], i) => (
          <Rise key={l} p={on(6 + i * 4)} style={{flex: 1}}>
            <Card accent={C.teal} style={{padding: '18px 22px', height: 190}}>
              <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 80, color: C.teal, lineHeight: 1.05}}>{n}</div>
              <div style={{fontSize: 25, fontWeight: 600, lineHeight: 1.2}}>{l}</div>
            </Card>
          </Rise>
        ))}
      </div>
      <div style={{marginTop: 22}}>
        {rows.map(([h, dec, t, c], i) => (
          <Rise key={h} p={on(24 + i * 8)} dx={30} dy={0} style={{marginTop: 12}}>
            <Card accent={c} style={{padding: '22px 26px', display: 'flex', alignItems: 'center', gap: 22}}>
              <div style={{width: 80, fontFamily: SERIF, fontWeight: 600, fontSize: 40}}>{h}</div>
              <Pill color={c} size={22} style={{width: 150, justifyContent: 'center'}}>{dec}</Pill>
              <div style={{flex: 1, fontSize: 32, fontWeight: 550}}>{t}</div>
            </Card>
          </Rise>
        ))}
      </div>
      <Note>Hypotheses were registered and hashed before the 29 test patients were opened. Four-signal model, offline pipeline (v02g). Convulsive = focal to bilateral tonic-clonic.</Note>
    </>
  );
};

/** Team introduction, full frame: the only shot with all four students together. */
export const D0: React.FC<SceneProps> = ({seg}) => {
  const f = useCurrentFrame();
  const p = Math.min(1, Math.max(0, (f - 8) / 12));
  const [a] = seg.pieces[0];
  return (
    <div style={{position: 'absolute', inset: 0, background: '#0b1318', overflow: 'hidden'}}>
      <HeldVideo name={seg.clip!} ss={a} clipDur={10.7} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 380, background: 'linear-gradient(transparent, rgba(8,14,18,0.85))'}} />
      <div style={{position: 'absolute', left: 96, bottom: 150, opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
        <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 110, color: '#fff', lineHeight: 1}}>ICTRA</div>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 36, color: C.glow, marginTop: 10}}>Tiffany, Helena, Carina, Constance</div>
        <div style={{fontFamily: SANS, fontSize: 26, color: 'rgba(255,255,255,0.8)', marginTop: 4}}>WAICY 2026, AI Showcase</div>
        {/* ictra.vercel.app journey page: an Arduino board that reads the signals; detection comes from the model on SeizeIT2 data. */}
        <div style={{fontFamily: SANS, fontSize: 25, fontWeight: 600, color: '#fff', marginTop: 14, opacity: Math.min(1, Math.max(0, (f - 10) / 15))}}>
          What we built: an AI model that detects seizures from wearable-sensor signals, and a bench prototype that records muscle (EMG) signals
        </div>
      </div>
    </div>
  );
};

/** Narrated card: what the team built, and what it stands on (rubric: Originality, "separates the team's own original
 *  contribution from others' work"). Ours: docs/PREREGISTRATION.md (+ .sha256), src/04_train_ablation.py with rule
 *  baselines, v11 causal pipeline in src/ictra_lib.py. Built on: SeizeIT2 (CC0), SzCORE scoring, XGBoost, the board. */
export const Own: React.FC<SceneProps> = ({seg}) => {
  const s = useSteps(seg.steps);
  const ours: [string, string][] = [
    ['A test registered before we opened the data', 'Hypotheses hashed, 29 patients held back, run once'],
    ['Models checked against hand-written rules', 'Same patients, same scoring, one change per version'],
    ['A pipeline built to run in real time', 'Every decision uses only past data (apart from about 40 ms of resampling)'],
    ['Bench prototype: firmware and software', 'Live EMG from a commercial board, code written by us'],
  ];
  const theirs = ['SeizeIT2 recordings (multicentre study led by KU Leuven; open data)', 'SzCORE rules for scoring seizure events', 'XGBoost, an open-source library', 'A commercial signal-acquisition board and electrodes'];
  return (
    <>
      <Tag p={s.on(0)}>Original work</Tag>
      <Headline text="What we built, and what we built on" from={2} size={66} style={{marginTop: 14}} />
      {/* Swinnen et al. 2026: the published detector uses behind-the-ear EEG and ECG; ICTRA adds EMG and movement (P4 ablation). */}
      {/* RESULTS.md v02g frozen tau per patient: FA/24h A 0.86, C 0.23; sensitivity A 0.273, C 0.331 (29 vs 28 seizures in total). */}
      <Rise p={s.on(1)} style={{marginTop: 14}}>
        <Card accent={C.teal} style={{padding: '12px 26px'}}>
          <div style={{fontSize: 18, fontWeight: 700, letterSpacing: 2, color: C.teal}}>OUR FINDING</div>
          <div style={{fontSize: 30, fontWeight: 700, lineHeight: 1.25, marginTop: 2}}>Adding heart, muscle and movement signals mostly cut false alarms: 0.86 to 0.23 a day at our alert setting, on 29 unseen patients.</div>
        </Card>
      </Rise>
      <Rise p={s.on(0, 20)} style={{marginTop: 10}}>
        <div style={{fontSize: 17, fontWeight: 700, letterSpacing: 2, color: C.muted}}>FIVE BIG IDEAS IN ICTRA</div>
        <div style={{display: 'flex', gap: 10, marginTop: 6}}>
          {['Perception: four body sensors', 'Representation and reasoning: 44 features, 3-of-5 alert rule', 'Learning: trained on clinician-labelled hours', 'Natural interaction: an alert a caregiver can answer', 'Societal impact: safety at night, honest limits'].map((x, k) => (
            <div key={x} style={{flex: 1, display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 14, background: 'rgba(20,38,46,0.06)', fontSize: 17, fontWeight: 600, lineHeight: 1.2}}>
              <div style={{width: 26, height: 26, borderRadius: 13, background: C.ink, color: C.glow, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 800, flex: 'none'}}>{k + 1}</div>{x}
            </div>
          ))}
        </div>
      </Rise>
      <div style={{display: 'flex', gap: 28, marginTop: 16}}>
        <div style={{flex: 1.45, display: 'flex', flexDirection: 'column', gap: 8}}>
          {ours.map(([h, sub], i) => {
            const p = i === 3 ? s.on(4, 20) : s.on(i + 2);
            return (
              <Rise key={h} p={p} dx={-30} dy={0}>
                <Card accent={C.teal} style={{padding: '10px 26px', display: 'flex', alignItems: 'center', gap: 22, background: `rgba(13,108,134,${0.04 + 0.12 * Math.min(1, p) * (i >= 2 ? 1 : 1 - s.on(i + 3))})`}}>
                  <div style={{width: 58, height: 58, borderRadius: 29, background: C.teal, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 800, flex: 'none'}}>{i + 1}</div>
                  <div>
                    <div style={{fontSize: 36, fontWeight: 700, lineHeight: 1.15}}>{h}</div>
                    <div style={{fontSize: 24, color: C.muted, marginTop: 4}}>{sub}</div>
                  </div>
                </Card>
              </Rise>
            );
          })}
        </div>
        <Rise p={s.on(0, 8)} style={{flex: 1}}>
          <Card style={{padding: '22px 28px'}}>
            <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 40, color: C.muted}}>Built on the work of others</div>
            {theirs.map((t, i) => (
              <Rise key={t} p={s.on(0, 14 + i * 5)} dx={20} dy={0} style={{display: 'flex', gap: 16, alignItems: 'flex-start', marginTop: 18}}>
                <div style={{width: 16, height: 16, borderRadius: 8, border: `3px solid ${C.muted}`, marginTop: 11, flex: 'none'}} />
                <div style={{fontSize: 29, fontWeight: 500, lineHeight: 1.3}}>{t}</div>
              </Rise>
            ))}
          </Card>
        </Rise>
      </div>
    </>
  );
};

/** Spoken closing highlight, v2: the published ear-worn detector against ICTRA with BOTH detection rate and false alarms
 *  in large type, and the caveat spoken and shown. 149 per day and 73% sensitivity: Swinnen et al., Epilepsia Open 2026
 *  (detector alone, before human review). ICTRA 0.23 per 24 h, 33% of all seizures, 77% of convulsive:
 *  results/locked_test/RESULTS.md, v02g model C. 0.23 per day is one alarm every 4.3 days. Different datasets and protocols. */
export const Close: React.FC<SceneProps> = ({seg}) => {
  const s = useSteps(seg.steps);
  const last = s.on(3, 0, 60);
  const Col: React.FC<{x: number; who: string; sens: string; sensSub: string; fa: number; faDec: number; faSub: string; col: string; pSens: number; pFa: number}> =
    ({x, who, sens, sensSub, fa, faDec, faSub, col, pSens, pFa}) => (
      <div style={{position: 'absolute', left: x, top: 150, width: 800}}>
        <Rise p={pSens}>
          <div style={{fontFamily: SANS, fontSize: 34, fontWeight: 700, color: '#fff'}}>{who}</div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 20, marginTop: 14}}>
            <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 150, lineHeight: 1, color: '#fff'}}>{sens}</div>
            <div style={{fontFamily: SANS, fontSize: 30, color: 'rgba(255,255,255,0.8)', lineHeight: 1.25}}>{sensSub}</div>
          </div>
        </Rise>
        <Rise p={pFa} style={{marginTop: 30}}>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 20}}>
            <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 150, lineHeight: 1, color: col}}><CountUp to={fa} p={pFa} decimals={faDec} /></div>
            <div style={{fontFamily: SANS, fontSize: 30, color: 'rgba(255,255,255,0.8)', lineHeight: 1.25}}>false alarms<br />a day</div>
          </div>
          <div style={{fontFamily: SANS, fontSize: 25, color: 'rgba(255,255,255,0.65)', marginTop: 8}}>{faSub}</div>
        </Rise>
      </div>
    );
  return (
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 40%, #12303a 0%, #070d11 75%)', overflow: 'hidden'}}>
      <div style={{opacity: 1 - last}}>
        <div style={{position: 'absolute', left: 96, top: 60}}>
          <Tag color={C.glow}>False alarms and detection, side by side</Tag>
        </div>
        {/* RESULTS.md v02g C: 0.331 per patient, 29/181 pooled; FBTC 18/22 pooled, 0.774 per patient; 0.23 FA/24h. */}
        <Col x={96} who="ICTRA offline model, 29 unseen patients" sens="33%" sensSub="per patient; in total 29 of 181 (16%). Convulsive: 18 of 22 caught" fa={0.23} faDec={2} faSub="about one false alarm every four days" col={C.glow} pSens={s.on(0, 4)} pFa={s.on(0, 40)} />
        <Col x={1010} who="A published detector for the same wearable" sens="78%" sensSub="per patient (73% of all seizures)" fa={149} faDec={0} faSub="the detector on its own, before human review: 6.22 an hour x 24" col="#ff8f7a" pSens={s.on(1)} pFa={s.on(1, 20)} />
        {/* Swinnen et al. 2026 abstract: after human review sensitivity 0.31, precision 0.83. */}
        <Rise p={s.on(1, 40)} style={{position: 'absolute', left: 1010, top: 640, fontFamily: SANS, fontSize: 25, color: 'rgba(255,255,255,0.8)'}}>After human review: 31% of seizures, precision 0.83</Rise>
        {/* RESULTS.md v11 C frozen tau, per patient: sensitivity 0.348, FA/24h 0.99. */}
        <Rise p={s.on(0, 60)} style={{position: 'absolute', left: 96, top: 680}}>
          <div style={{padding: '12px 24px', borderRadius: 18, border: `2px solid ${C.glow}`, fontFamily: SANS, fontSize: 28, fontWeight: 600, color: '#fff'}}>Real-time version: 35% per patient, 0.99 false alarms a day</div>
        </Rise>
        <Rise p={s.on(2)} style={{position: 'absolute', left: 96, right: 96, top: 770, textAlign: 'center'}}>
          <Pill color={C.glow} filled={false} size={24}>Overlapping but different patient sets from the SeizeIT2 study (192 adults vs our 29), different signals and scoring: not a head-to-head test</Pill>
        </Rise>
      </div>
      <Layer p={last}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center'}}>
          <Headline text="Best on convulsive seizures, the type most linked to SUDEP." from={s.start(3) + 4} size={66} color="#fff" style={{textAlign: 'center'}} />
          <Headline text="Other seizure types are next." from={s.start(3) + 26} size={84} color={C.glow} style={{textAlign: 'center', marginTop: 10}} />
          <Rise p={s.on(3, 40)} style={{marginTop: 40}}>
            <Pill color={C.glow} filled={false} size={28}>No alert is not a guarantee. Research prototype, not a medical device.</Pill>
          </Rise>
        </div>
      </Layer>
      <div style={{position: 'absolute', left: 96, right: 96, top: 860, fontFamily: SANS, fontSize: 20, lineHeight: 1.35, color: 'rgba(255,255,255,0.62)', opacity: 1 - 0.4 * last}}>
        Published: Swinnen et al., Epilepsia Open 2026 (192 adults, behind-the-ear EEG and ECG). ICTRA: 29 held-out patients, SzCORE scoring, locked test.
      </div>
    </div>
  );
};
