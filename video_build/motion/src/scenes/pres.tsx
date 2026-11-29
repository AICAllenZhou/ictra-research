import React from 'react';
import {Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {HeldVideo} from '../Film';
import {Arrow, BigIdea, C, Card, CountUp, Flow, Headline, KenBurns, Layer, ModelChip, Note, Person, Pill, Rise, SANS, SERIF, SIG, SceneProps, Tag, Trace, img, useSteps} from '../lib';

// Numbers on these scenes: results/locked_test/RESULTS.md (v02g), results/locked_test_recompute/README.md,
// data/catalog/splits.json, and the two literature figures as cited on the project website (Problem page).

const Photo: React.FC<{src: string; radius?: number; shade?: number; pos?: string; children?: React.ReactNode}> = ({src, radius = 36, shade = 0.62, pos, children}) => (
  <div style={{position: 'absolute', inset: 0, borderRadius: radius, overflow: 'hidden', background: C.dark, boxShadow: '0 40px 90px -45px rgba(20,38,46,0.7)'}}>
    <KenBurns src={img(src)} pos={pos} />
    <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(8,14,18,${shade}) 0%, rgba(8,14,18,${shade * 0.55}) 55%, rgba(8,14,18,${shade * 0.9}) 100%)`}} />
    <div style={{position: 'absolute', inset: 0, padding: 54}}>{children}</div>
  </div>
);

const Credit: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: 54, right: 54, bottom: 34, fontFamily: SANS, fontSize: 19, color: 'rgba(255,255,255,0.7)', lineHeight: 1.35}}>{children}</div>
);

export const P1: React.FC<SceneProps> = ({seg}) => {
  const s = useSteps(seg.steps);
  const p1 = s.on(1);
  const dots = Array.from({length: 100});
  return (
    <>
      <Layer p={1 - p1}>
        <Photo src="p2-night-bedroom.jpg" pos="40% 50%">
          <Tag color={C.glow}>ICTRA</Tag>
          <Headline text="The seizures nobody sees" from={10} size={86} color="#fff" style={{marginTop: 26}} />
          <Rise p={s.on(0, 110)} style={{marginTop: 34, fontSize: 36, lineHeight: 1.35, color: 'rgba(255,255,255,0.86)', width: 820}}>
            What frightens my grandmother most: not the seizures she sees, but the ones that happen when nobody is around.
          </Rise>
          <Credit>Concept render (AI-generated)</Credit>
        </Photo>
      </Layer>
      <Layer p={p1}>
        <Photo src="p12-asleep-ear-patch.jpg" shade={0.8} pos="35% 50%">
          <Headline text="More than half" from={s.start(1) + 6} size={120} color="#fff" />
          <Rise p={s.on(1, 22)} style={{fontSize: 44, fontWeight: 500, lineHeight: 1.25, color: '#fff', marginTop: 8}}>
            of seizures go unreported, especially during sleep
          </Rise>
          {/* The highlighted part is the UNREPORTED share and it runs past the halfway mark. Its soft right edge shows that
              the exact share is not drawn: the cited study supports "more than half", and no exact value is claimed here. */}
          <Rise p={s.on(1, 30)} style={{marginTop: 40, position: 'relative', height: 120}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 34, height: 52, borderRadius: 26, background: 'rgba(255,255,255,0.14)', border: '1.5px solid rgba(255,255,255,0.28)', overflow: 'hidden'}}>
              <div style={{width: `${55.5 * s.on(1, 36, 60)}%`, height: '100%', background: '#f0a35e'}} />
            </div>
            <div style={{position: 'absolute', left: '50%', top: 22, width: 3, height: 76, background: '#fff'}} />
            <div style={{position: 'absolute', left: '50%', top: -8, transform: 'translateX(-50%)', fontSize: 22, fontWeight: 700, color: '#fff'}}>half</div>
            <div style={{position: 'absolute', left: 22, top: 44, fontSize: 26, fontWeight: 800, letterSpacing: 2, color: '#14262e'}}>UNREPORTED</div>
            <div style={{position: 'absolute', right: 22, top: 46, fontSize: 24, fontWeight: 600, color: 'rgba(255,255,255,0.75)'}}>reported</div>
          </Rise>
          <Rise p={s.on(2)} style={{marginTop: 30, padding: '26px 30px', borderRadius: 22, background: 'rgba(255,255,255,0.10)', border: '1.5px solid rgba(255,255,255,0.22)', fontSize: 34, lineHeight: 1.35, color: '#fff'}}>
            Without an accurate record, doctors may not know how often seizures happen, or whether treatment is working.
          </Rise>
          <Credit>
            Source: Hoppe, Poepel, Elger. Arch Neurol 2007;64:1595-1599: patients did not record 323 of 582 seizures seen on video-EEG (55.5%). Image: concept render (AI-generated).
          </Credit>
        </Photo>
      </Layer>
    </>
  );
};

export const P2: React.FC<SceneProps> = ({seg, w}) => {
  const s = useSteps(seg.steps);
  return (
    <>
      <Tag p={s.on(0)}>Why it matters</Tag>
      <BigIdea n={5} name="Societal Impact" p={s.on(0, 24)} />
      <div style={{position: 'absolute', top: 48, left: 0, right: 0, height: 270, borderRadius: 30, overflow: 'hidden', boxShadow: '0 30px 60px -36px rgba(20,38,46,0.6)'}}>
        <KenBurns src={img('p9-empty-waiting-room.jpg')} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(8,14,18,0.82), rgba(8,14,18,0.15))'}} />
        <div style={{position: 'absolute', left: 36, top: 34, width: 700, fontFamily: SERIF, fontWeight: 600, fontSize: 40, lineHeight: 1.18, color: '#fff'}}>
          Convulsive seizures: the major risk factor for sudden unexpected death in epilepsy (SUDEP). Nighttime supervision may lower it.
        </div>
      </div>
      <Rise p={s.on(1)} style={{position: 'absolute', top: 348, left: 0, right: 0}}>
        <Card style={{padding: '26px 36px', display: 'flex', alignItems: 'center', gap: 36}}>
          <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 170, lineHeight: 1, color: C.teal, transform: `scale(${0.85 + 0.15 * s.on(1, 6)})`}}>0.83</div>
          <div>
            <div style={{fontSize: 36, fontWeight: 600, lineHeight: 1.25}}>monitoring beds per 1,000 people with drug-resistant epilepsy</div>
            <div style={{fontSize: 28, color: C.muted, marginTop: 8}}>British Columbia. Hospital beds are for diagnosis; at home, families need alerts and an accurate seizure count.</div>
          </div>
        </Card>
      </Rise>
      <Rise p={s.pop(2)} style={{position: 'absolute', top: 660, left: 0}}>
        <Pill size={38} style={{padding: '22px 36px'}}>Can monitoring move outside the hospital?</Pill>
      </Rise>
      <Note style={{width: w}}>Sources: Couper et al., Can J Neurol Sci 2025;52:42-43 (online 2024) (beds); Harden et al., Neurology 2017; Langan et al., Neurology 2005 (SUDEP risk). Image: concept render (AI-generated).</Note>
    </>
  );
};

const SignalRow: React.FC<{i: number; lit: number; ask: number; w: number}> = ({i, lit, ask, w}) => {
  const g = SIG[i];
  const a = 0.22 + 0.78 * lit;
  return (
    <Card accent={lit > 0.5 ? g.c : undefined} style={{height: 88, display: 'flex', alignItems: 'center', padding: '0 28px', gap: 24, opacity: a, background: `rgba(255,255,255,${0.5 + 0.45 * lit})`}}>
      <div style={{width: 210}}>
        <div style={{fontSize: 34, fontWeight: 700, color: g.c}}>{g.name}</div>
        <div style={{fontSize: 22, color: C.muted}}>{g.sub}</div>
      </div>
      <Trace kind={g.k} color={g.c} w={w - 420} h={70} speed={lit > 0.5 ? 1 : 0.25} />
      <div style={{width: 60, textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 60, color: g.c, opacity: ask, transform: `scale(${0.5 + 0.5 * ask})`}}>?</div>
    </Card>
  );
};

const Meter: React.FC<{label: string; value: number; color: string; p: number}> = ({label, value, color, p}) => (
  <div style={{flex: 1}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
      <div style={{fontSize: 27, fontWeight: 600}}>{label}</div>
      <CountUp to={value} p={p} suffix="%" style={{fontSize: 50, color}} />
    </div>
    <div style={{height: 14, borderRadius: 7, background: 'rgba(20,38,46,0.10)', marginTop: 6, overflow: 'hidden'}}>
      <div style={{width: `${value * p}%`, height: '100%', borderRadius: 7, background: color}} />
    </div>
  </div>
);

export const P3: React.FC<SceneProps> = ({seg, w}) => {
  const s = useSteps(seg.steps);
  return (
    <>
      <Tag p={s.on(0)}>Starting point</Tag>
      <BigIdea n={1} name="Perception" p={s.on(0, 24)} />
      <Headline text="Our baseline: EEG only (model A)" from={4} size={52} style={{marginTop: 14}} />
      <Rise p={s.on(0, 14)} style={{fontSize: 28, color: C.muted, marginTop: 4}}>Two channels from electrodes behind the ears. Same training and locked test as the final four-signal model.</Rise>
      <div style={{display: 'flex', flexDirection: 'column', gap: 14, marginTop: 22}}>
        {SIG.map((_, i) => (
          <Rise key={i} p={s.on(0, 10 + i * 5)}>
            <SignalRow i={i} w={w} lit={i === 0 ? 1 : s.on(2, i * 6)} ask={i === 0 ? 0 : s.pop(2, 8 + i * 6)} />
          </Rise>
        ))}
      </div>
      <Rise p={s.on(1)} style={{marginTop: 24}}>
        <Card style={{padding: '18px 30px', display: 'flex', gap: 50}}>
          <Meter label="Convulsive detected (per patient)" value={81} color={C.eeg} p={s.on(1, 6, 60)} />
          <Meter label="Non-motor detected (per patient)" value={9} color={C.alert} p={s.on(1, 16, 60)} />
        </Card>
      </Rise>
      <Rise p={s.pop(2, 30)} style={{marginTop: 10}}>
        <Pill size={22}>EEG alone catches most convulsive seizures. Could other signals help with the rest?</Pill>
      </Rise>
      <Note style={{bottom: -30}}>Locked test, average per patient (in total 19 of 22 convulsive, 2 of 75 focal non-motor). Traces are illustrations.</Note>
    </>
  );
};

export const P4: React.FC<SceneProps> = ({seg, w, h}) => {
  const s = useSteps(seg.steps);
  const f = useCurrentFrame();
  // v3: the body image is gone before the diagram appears (no two layouts at once)
  const body = Math.max(0, 1 - 2 * s.on(1));
  const bars = s.on(3);
  const curves = Math.min(s.on(2), 1 - bars);
  // v3: the body image fades out before the diagram fades in, so the two layouts never show at once
  const diagram = Math.min(Math.max(0, Math.min(1, (s.on(1) - 0.5) * 2)), 1 - s.on(2));
  const BW = 1728;
  const rowY = (i: number) => 120 + i * 150;
  const base = 720;
  const scale = 330 / 0.86;
  return (
    <>
      <Layer p={body} style={{background: '#05070b'}}>
        <Img src={img('four-signals-body.webp')} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 930, objectFit: 'contain', transform: `scale(${interpolate(f, [0, 260], [1.0, 1.05])})`}} />
        <div style={{position: 'absolute', left: 96, top: 70, width: 760, opacity: interpolate(f, [20, 35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
          <div style={{fontFamily: SANS, fontSize: 34, fontWeight: 650, lineHeight: 1.3, color: '#fff'}}>Our question: the published detector for this wearable uses EEG and ECG. Do muscle and movement signals help, and how much?</div>
          <div style={{fontFamily: SANS, fontSize: 20, color: 'rgba(255,255,255,0.7)', marginTop: 8}}>Published detector: Swinnen et al., Epilepsia Open 2026.</div>
        </div>
      </Layer>
      <Layer p={diagram}>
        <div style={{position: 'absolute', left: 96, top: 64, width: BW, height: 850}}>
          <Tag>Multimodal fusion</Tag>
          <BigIdea n={3} name="Learning" p={s.on(1, 24)} line="Learned from clinician-labelled hours, not hand-written rules" />
          <Headline text="Four signals, one classifier" from={s.start(1) + 4} size={70} style={{marginTop: 14}} />
          <svg width={BW} height={850} style={{position: 'absolute', left: 0, top: 0}}>
            {SIG.map((g, i) => (
              <Flow key={i} d={`M 590 ${rowY(i) + 100} C 720 ${rowY(i) + 100}, 720 ${rowY(1.5) + 100 + (i - 1.5) * 24}, 840 ${rowY(1.5) + 100 + (i - 1.5) * 24}`} color={g.c} p={s.on(1, 14 + i * 5)} />
            ))}
            <Flow d={`M 1190 ${rowY(1.5) + 100} L 1330 ${rowY(1.5) + 100}`} color={C.teal} p={s.on(1, 40)} width={5} />
          </svg>
          {SIG.map((g, i) => (
            <Rise key={i} p={s.on(1, 8 + i * 5)} dx={-30} dy={0} style={{position: 'absolute', left: 0, top: rowY(i) + 41}}>
              <Card accent={g.c} style={{width: 580, height: 118, display: 'flex', alignItems: 'center', padding: '0 26px', gap: 20}}>
                <div style={{width: 180, fontSize: 34, fontWeight: 700, color: g.c}}>{g.name}</div>
                <Trace kind={g.k} color={g.c} w={320} h={84} />
              </Card>
            </Rise>
          ))}
          <Rise p={s.pop(1, 30)} dy={0} style={{position: 'absolute', left: 840, top: rowY(1.5) + 100 - 180}}>
            <div style={{width: 350, height: 360, borderRadius: 44, background: `linear-gradient(145deg, ${C.ink}, #0a3a48)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 0 ${6 + 6 * Math.sin(f / 9)}px rgba(13,108,134,0.18), 0 40px 80px -30px rgba(13,108,134,0.7)`}}>
              <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 60, color: '#fff'}}>Classifier</div>
              <div style={{fontSize: 23, color: 'rgba(255,255,255,0.75)', marginTop: 10, width: 270, textAlign: 'center', lineHeight: 1.3}}>learns patterns across signals, no hand-written rules</div>
            </div>
          </Rise>
          <Rise p={s.on(1, 46)} dx={30} dy={0} style={{position: 'absolute', left: 1340, top: rowY(1.5) + 100 - 85}}>
            <Card accent={C.teal} style={{width: 388, height: 170, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 34px'}}>
              <div style={{fontSize: 38, fontWeight: 700, color: C.teal, lineHeight: 1.15}}>Seizure probability</div>
              <div style={{fontSize: 24, color: C.muted, marginTop: 6}}>one value per 4-second window</div>
            </Card>
          </Rise>
          {/* RESULTS.md v02g: rule_eeg sensitivity 0.331 at 14.15 FA/24h; model C sensitivity 0.331 at 0.23 FA/24h. */}
          <Rise p={s.on(1, 80)} style={{position: 'absolute', left: 1000, top: 566, width: 488}}>
            <Card accent={C.alert} style={{padding: '14px 22px'}}>
              <div style={{fontSize: 19, fontWeight: 700, letterSpacing: 1, color: C.muted}}>SAME AVERAGE SENSITIVITY PER PATIENT (33%)</div>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 4}}>
                <span style={{fontSize: 25, fontWeight: 600}}>Hand-written EEG rule</span>
                <span style={{fontFamily: SERIF, fontWeight: 600, fontSize: 46, color: C.alert}}>14.2</span>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
                <span style={{fontSize: 25, fontWeight: 600}}>Learned four-signal model</span>
                <span style={{fontFamily: SERIF, fontWeight: 600, fontSize: 46, color: C.teal}}>0.23</span>
              </div>
              <div style={{fontSize: 19, color: C.muted}}>false alarms a day, locked test</div>
              <div style={{fontSize: 18, color: C.muted}}>In total the rule caught 42 of 181 seizures, the model 29.</div>
            </Card>
          </Rise>
          <Rise p={s.on(2)} style={{position: 'absolute', left: 0, top: 752, display: 'flex', alignItems: 'center', gap: 20}}>
            <div style={{fontSize: 32, fontWeight: 650, marginRight: 8}}>Compared under the same conditions:</div>
            {[
              ['A: EEG', C.eeg],
              ['B: EEG + ECG', C.ecg],
              ['C: all four signals', C.teal],
            ].map(([t, c], i) => (
              <Rise key={t} p={s.pop(2, 8 + i * 7)} dy={16}>
                <Pill color={c} size={30}>{t}</Pill>
              </Rise>
            ))}
          </Rise>
          <Note>Traces are illustrations, not recordings.</Note>
        </div>
      </Layer>
      <Layer p={curves}>
        {/* Share of learned gain: results/dev/v02g_grid_fix/importance_C_eeg_ecg_emg_acc__xgb__f*_s*.csv, 75 models (5 folds x 15
            seeds), gain share per model then averaged: EEG 67.0, ECG 21.3, movement 8.4, EMG 3.3. Top features: eeg_logvar_1_rel,
            eeg_ll_1_rel, ecg_hr_rise, acc_logjerk (src/ictra_lib.py). F1 at frozen tau, locked test (RESULTS.md v02g, per patient):
            A 0.215, B 0.314, C 0.337; best single-signal rule 0.055 (rule_emg; H4 held). */}
        <div style={{position: 'absolute', left: 96, top: 64, width: BW, height: 850}}>
          <Tag>What each signal contributed</Tag>
          <Headline text="What the model learned to rely on" from={s.start(2) + 4} size={64} style={{marginTop: 14}} />
          <div style={{display: 'flex', gap: 36, marginTop: 26}}>
            <Rise p={s.on(2, 6)} style={{flex: 1.35}}>
              <Card style={{padding: '22px 30px'}}>
                <div style={{fontSize: 21, fontWeight: 700, letterSpacing: 1, color: C.muted}}>SHARE OF WHAT 75 TRAINED MODELS LEARNED FROM (44 INPUTS)</div>
                {[
                  ['EEG', 67, C.eeg, 'signal power and line length, compared with the last 5 minutes'],
                  ['ECG', 21, C.ecg, 'heart-rate rise above its baseline'],
                  ['Movement', 8, C.acc, 'jerk: sudden changes in motion'],
                  ['EMG', 3, C.emg, 'muscle activity bursts'],
                ].map(([n, v, c, ex], k) => {
                  const q = s.on(2, 12 + k * 8, 60);
                  return (
                    <div key={n as string} style={{marginTop: 16}}>
                      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
                        <div style={{width: 150, fontSize: 30, fontWeight: 700, color: c as string}}>{n}</div>
                        <div style={{flex: 1, height: 26, borderRadius: 13, background: 'rgba(20,38,46,0.08)', overflow: 'hidden'}}>
                          <div style={{width: `${(v as number) * q}%`, height: '100%', borderRadius: 13, background: c as string}} />
                        </div>
                        <CountUp to={v as number} p={q} suffix="%" style={{width: 90, textAlign: 'right', fontSize: 38, color: c as string}} />
                      </div>
                      <div style={{marginLeft: 168, fontSize: 22, color: C.muted, marginTop: 2}}>{ex}</div>
                    </div>
                  );
                })}
              </Card>
            </Rise>
            <Rise p={s.on(2, 30)} style={{flex: 1}}>
              <Card accent={C.teal} style={{padding: '22px 30px'}}>
                <div style={{fontSize: 21, fontWeight: 700, letterSpacing: 1, color: C.muted}}>LOCKED TEST: EVENT F1 PER PATIENT (1.0 = EVERY SEIZURE CAUGHT, NO FALSE ALARMS)</div>
                {[
                  ['A: EEG', 0.215, C.eeg],
                  ['B: EEG + ECG', 0.314, C.ecg],
                  ['C: all four', 0.337, C.teal],
                  ['Best hand-written rule', 0.055, C.muted],
                ].map(([n, v, c], k) => {
                  const q = s.on(2, 36 + k * 8, 60);
                  return (
                    <div key={n as string} style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 18}}>
                      <div style={{width: 250, fontSize: 26, fontWeight: 650}}>{n}</div>
                      <div style={{flex: 1, height: 24, borderRadius: 12, background: 'rgba(20,38,46,0.08)', overflow: 'hidden'}}>
                        <div style={{width: `${((v as number) / 0.4) * 100 * q}%`, height: '100%', borderRadius: 12, background: c as string}} />
                      </div>
                      <CountUp to={v as number} p={q} decimals={3} style={{width: 96, textAlign: 'right', fontSize: 32, color: c as string}} />
                    </div>
                  );
                })}
                <div style={{fontSize: 22, color: C.muted, marginTop: 16, lineHeight: 1.3}}>Weighing all signals together beats every single-signal rule (pre-registered H4, held).</div>
              </Card>
            </Rise>
          </div>
          <Note style={{width: 1480}}>Model: gradient-boosted trees (XGBoost, 400 trees per model). Importance = each signal's share of XGBoost gain (average gain per split, summed over the signal's features), averaged over 5 folds by 15 seeds. F1: 29 unseen patients, fixed thresholds, offline model (v02g).</Note>
        </div>
      </Layer>
      <Layer p={bars}>
        {/* v3: the spoken 0.04 shown as what it is (pre-registered H1, equal detection), next to the fixed-threshold result.
            RESULTS.md v02g: H1 C 0.04 vs A 0.86 (target sensitivity 0.381, convulsive + focal motor); frozen tau per patient
            A 0.86 FA/24h, sensitivity 0.273; C 0.23, 0.331. */}
        <div style={{position: 'absolute', left: 96, top: 64, width: BW, height: 850}}>
          <Tag>Multimodal fusion</Tag>
          <ModelChip kind="offline" p={s.on(3, 10)} style={{top: 0, right: 0}} />
          <Headline text="Same detection rate on convulsive and focal motor seizures: false alarms 0.86 to 0.04 a day" from={s.start(3) + 4} size={44} style={{marginTop: 14, width: 1440}} />
          {[
            {x: 0, eyebrow: 'PRE-REGISTERED TEST H1: EEG ONLY VS ALL FOUR SIGNALS', bars: [['EEG only', 0.86, C.eeg], ['All four signals', 0.04, C.teal]], d: 6},
          ].map((g) => {
            const baseY = 640, sc = 270 / 0.86;
            return (
              <div key={g.eyebrow} style={{position: 'absolute', left: g.x, top: 0, width: 660, height: 850}}>
                <div style={{position: 'absolute', left: 0, top: 172, fontSize: 22, fontWeight: 700, letterSpacing: 1, color: C.ink, opacity: s.on(3, g.d), width: 640}}>{g.eyebrow}</div>
                {g.bars.map(([lab, v, c], k) => {
                  const q = s.on(3, g.d + 8 + k * 18, 40);
                  const hgt = Math.max(5, (v as number) * sc * q);
                  const bx = 40 + k * 320;
                  return (
                    <React.Fragment key={lab as string}>
                      <div style={{position: 'absolute', left: bx, top: baseY - hgt, width: 220, height: hgt, borderRadius: '14px 14px 0 0', background: c as string}} />
                      <div style={{position: 'absolute', left: bx - 60, width: 340, top: baseY - hgt - 108, textAlign: 'center', opacity: Math.min(1, q * 2)}}>
                        <CountUp to={v as number} p={q} decimals={2} style={{fontSize: 100, color: c as string, lineHeight: 1}} />
                      </div>
                      <div style={{position: 'absolute', left: bx - 60, width: 340, top: baseY + 14, textAlign: 'center', fontSize: 32, fontWeight: 650, opacity: Math.min(1, q * 2)}}>{lab}</div>
                    </React.Fragment>
                  );
                })}
                <div style={{position: 'absolute', left: 0, top: baseY, width: 620, height: 4, borderRadius: 2, background: C.ink, opacity: s.on(3, g.d)}} />
              </div>
            );
          })}
          <Rise p={s.on(3, 60)} style={{position: 'absolute', left: 860, top: 250, width: 640}}>
            <Card accent={C.teal} style={{padding: '24px 30px'}}>
              <div style={{fontSize: 30, fontWeight: 700, lineHeight: 1.3}}>A fair comparison fixed before the test: both models set to catch the same share of convulsive and focal motor seizures.</div>
              <div style={{fontSize: 28, fontWeight: 650, lineHeight: 1.3, color: C.teal, marginTop: 16}}>This is not the setting ICTRA runs at. At its alert setting, used for every other result: 0.23 false alarms a day.</div>
            </Card>
          </Rise>
          <div style={{position: 'absolute', left: 0, top: 748, width: 1480, fontSize: 22, lineHeight: 1.35, color: C.muted, opacity: s.on(3, 30)}}>
            Locked test, 29 unseen patients, ICTRA offline model, average per patient.
          </div>
        </div>
      </Layer>
      <div style={{position: 'absolute', left: 96, top: 64, width: BW, height: 850, pointerEvents: 'none'}}>
        <BigIdea n={3} name="Learning" p={Math.max(s.on(2), 0) * (1 - body) * (1 - bars)} line="Learned from clinician-labelled hours, not hand-written rules" />
      </div>
    </>
  );
};

export const P5: React.FC<SceneProps> = ({seg, w}) => {
  const s = useSteps(seg.steps);
  const lw = 540;
  return (
    <>
      <Tag p={s.on(0)}>What we learned</Tag>
      <Headline text="More information is not always better" from={4} size={56} style={{marginTop: 14}} />
      <div style={{position: 'absolute', top: 150, left: 0, width: lw}}>
        <Rise p={s.on(1)}>
          <Card style={{padding: '16px 24px'}}>
            <div style={{fontSize: 24, fontWeight: 650, color: C.muted}}>Heart signal at rest</div>
            <Trace kind="ecg" color={C.ecg} w={lw - 48} h={84} />
          </Card>
        </Rise>
        <Rise p={s.on(1, 10)} style={{marginTop: 16}}>
          <Card accent={C.ecg} style={{padding: '16px 24px'}}>
            <div style={{fontSize: 24, fontWeight: 650, color: C.ecg}}>During a convulsion: movement artifact</div>
            <Trace kind="noisy" color={C.ecg} w={lw - 48} h={84} speed={1.6} />
          </Card>
        </Rise>
        <Rise p={s.on(2)} style={{marginTop: 16}}>
          <Card accent={C.acc} style={{padding: '18px 24px'}}>
            <div style={{fontSize: 27, fontWeight: 650, lineHeight: 1.3}}>A wrist device measures movement, and sometimes pulse or skin response, but not brain activity. A seizure without visible movement can pass unnoticed.</div>
          </Card>
        </Rise>
        <Rise p={s.pop(3)} style={{marginTop: 18}}>
          <Pill size={24} filled={false}>So we tested the combinations, not assumptions</Pill>
        </Rise>
      </div>
      {/* Sensor placement figure as shown on the project website (Engineering page). */}
      <Rise p={s.on(0, 20) * (1 - s.on(3))} style={{position: 'absolute', top: 150, left: lw + 30, width: w - lw - 30}}>
        <Card style={{padding: 14, height: 660, overflow: 'hidden'}}>
          <Img src={staticFile('img/figs/seizeit2-swinnen-2026-fig1.png')} style={{width: '100%', height: 560, objectFit: 'contain'}} />
          <div style={{fontSize: 19, color: C.muted, textAlign: 'center', marginTop: 6}}>Sensor placement in the SeizeIT2 recordings. Figure 1 of Swinnen et al., Epilepsia Open 2026.</div>
        </Card>
      </Rise>
      {/* v3: the team's own evidence for 'more is not always better'. RESULTS.md v02g, per patient: FBTC A 0.811, C 0.774;
          focal_nonmotor A 0.086, C 0.167 (12 patients); FA/24h A 0.86, B 0.42, C 0.23. */}
      <Rise p={s.on(3, 6)} style={{position: 'absolute', top: 150, left: lw + 30, width: w - lw - 30}}>
        <Card accent={C.teal} style={{padding: '18px 22px', height: 660, position: 'relative'}}>
          <div style={{fontSize: 19, fontWeight: 700, letterSpacing: 1, color: C.muted, lineHeight: 1.3}}>OUR LOCKED TEST: WHAT ADDING SIGNALS CHANGED</div>
          <div style={{display: 'flex', marginTop: 14, fontSize: 21, fontWeight: 700, color: C.muted}}>
            <div style={{flex: 1}} /><div style={{width: 96, textAlign: 'right', color: C.eeg}}>EEG only</div><div style={{width: 110, textAlign: 'right', color: C.teal}}>All four</div>
          </div>
          {[
            ['Convulsive seizures caught', '81%', '77%', '19 vs 18 of 22 in total: within the uncertainty'],
            ['Focal non-motor caught', '9%', '17%', 'uncertain: only 12 patients had these'],
            ['False alarms a day', '0.86', '0.23', 'adding ECG alone: 0.42'],
          ].map(([lab, a1, a2, sub], k) => (
            <Rise key={lab} p={s.on(3, 14 + k * 10)} style={{marginTop: 16, paddingTop: 12, borderTop: '1.5px solid rgba(20,38,46,0.12)'}}>
              <div style={{display: 'flex', alignItems: 'baseline'}}>
                <div style={{flex: 1, fontSize: 24, fontWeight: 650, lineHeight: 1.2}}>{lab}</div>
                <div style={{width: 96, textAlign: 'right', fontFamily: SERIF, fontWeight: 600, fontSize: 40, color: C.eeg}}>{a1}</div>
                <div style={{width: 110, textAlign: 'right', fontFamily: SERIF, fontWeight: 600, fontSize: 40, color: C.teal}}>{a2}</div>
              </div>
              {sub ? <div style={{fontSize: 19, color: C.muted, marginTop: 2}}>{sub}</div> : null}
            </Rise>
          ))}
          <Rise p={s.on(3, 50)} style={{marginTop: 22, fontSize: 27, fontWeight: 700, color: C.teal, lineHeight: 1.25}}>Our answer: extra signals mostly cut false alarms. They did not clearly catch more seizures.</Rise>
          <div style={{position: 'absolute', left: 22, bottom: 16, fontSize: 18, color: C.muted}}>Average per patient, 29 unseen patients, ICTRA offline model.</div>
        </Card>
      </Rise>
      <Note style={{bottom: -30}}>Traces are illustrations. Wearable alarms: validated for tonic-clonic seizures only (Beniczky et al., Epilepsia 2021).</Note>
    </>
  );
};
export const P6: React.FC<SceneProps> = ({seg, w}) => {
  const s = useSteps(seg.steps);
  const sizes = [20, 19, 19, 19, 19]; // data/catalog/splits.json dev_folds
  const gw = (w - 4 * 28) / 5;
  const cycling = s.since(1) >= 0;
  const test = cycling ? Math.floor(s.since(1) / 40) % 5 : -1;
  return (
    <>
      <Tag p={s.on(0)}>Training</Tag>
      <BigIdea n={3} name="Learning" p={s.on(0, 24)} />
      <Headline text="Patient-level five-fold cross-validation" from={4} size={64} style={{marginTop: 14, width: 1300}} />
      <div style={{display: 'flex', gap: 28, marginTop: 30}}>
        {sizes.map((n, g) => {
          const isTest = g === test;
          const col = isTest ? C.ecg : C.teal;
          return (
            <Card key={g} accent={cycling ? col : undefined} style={{width: gw, height: 440, padding: '20px 22px', transform: `translateY(${isTest ? -10 : 0}px) scale(${isTest ? 1.03 : 1})`, boxShadow: isTest ? `0 34px 60px -26px ${C.ecg}` : undefined}}>
              <div style={{fontSize: 30, fontWeight: 700, textAlign: 'center'}}>Group {g + 1}</div>
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '14px 6px', marginTop: 18, justifyItems: 'center'}}>
                {Array.from({length: n}).map((_, k) => {
                  const p = s.pop(0, 10 + g * 5 + k * 1.2);
                  return (
                    <div key={k} style={{transform: `scale(${p})`}}>
                      <Person color={col} size={36} />
                    </div>
                  );
                })}
              </div>
              <div style={{position: 'absolute'}} />
              <div style={{marginTop: 20, textAlign: 'center', fontSize: 28, fontWeight: 700, color: cycling ? col : C.muted}}>{cycling ? (isTest ? 'TEST' : 'Train') : `${n} patients`}</div>
            </Card>
          );
        })}
      </div>
      <Rise p={s.on(0, 40)} style={{marginTop: 30, fontSize: 36, fontWeight: 550}}>96 development patients, split into five groups.</Rise>
      <Rise p={s.on(1)} style={{marginTop: 10, fontSize: 36, fontWeight: 550}}>
        Every recording from one patient stays in one group, so the model is never tested on someone it trained on.
      </Rise>
      <Rise p={s.pop(2)} style={{marginTop: 22}}>
        <Pill size={34}>Alert threshold tuned on training patients only</Pill>
      </Rise>
    </>
  );
};

export const P7: React.FC<SceneProps> = ({seg}) => {
  const s = useSteps(seg.steps);
  // ITERATION_LOG.md: pre-registration hashed 2026-10-26 before the download; public on GitHub 2026-10-28, before any feature extraction.
  const items = ['Predictions and test procedure hashed before download', 'Made public before any analysis', '29 unseen patients, run once'];
  return (
    <>
      <Tag p={s.on(0)}>Locked test</Tag>
      <ModelChip kind="offline" p={s.on(1)} />
      <div style={{marginTop: 22, position: 'relative'}}>
        <div style={{position: 'absolute', left: 23, top: 26, width: 4, height: 100 * s.on(0, 20, 80), background: C.teal, borderRadius: 2}} />
        {items.map((t, i) => {
          const p = s.pop(0, 12 + i * 34);
          return (
            <div key={t} style={{display: 'flex', alignItems: 'center', gap: 22, height: 50, opacity: Math.min(1, p * 1.5)}}>
              <div style={{width: 50, height: 50, borderRadius: 25, background: C.teal, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 27, fontWeight: 800, transform: `scale(${p})`, boxShadow: `0 12px 26px -12px ${C.teal}`, zIndex: 1}}>{i + 1}</div>
              <div style={{fontSize: 32, fontWeight: 600}}>{t}</div>
            </div>
          );
        })}
      </div>
      <Rise p={s.on(1)} style={{display: 'flex', gap: 24, marginTop: 12}}>
        {/* RESULTS.md v02g model C: FBTC 0.774 [0.527, 0.952]; FA/24h 0.23 [0.06, 0.48]. */}
        <Card accent={C.teal} style={{flex: 1, padding: '12px 28px'}}>
          <CountUp to={77} p={s.on(1, 6, 60)} suffix="%" style={{fontSize: 104, lineHeight: 1, color: C.teal}} />
          <div style={{fontSize: 25, fontWeight: 600, marginTop: 2}}>of convulsive seizures detected (average per patient; 95% CI 53% to 95%)</div>
        </Card>
        <Card accent={C.teal} style={{flex: 1, padding: '12px 28px'}}>
          <CountUp to={0.23} p={s.on(1, 18, 60)} decimals={2} style={{fontSize: 104, lineHeight: 1, color: C.teal}} />
          <div style={{fontSize: 25, fontWeight: 600, marginTop: 2}}>false alarms a day (95% CI 0.06 to 0.48)</div>
        </Card>
      </Rise>
      <Rise p={s.pop(1, 40)} style={{marginTop: 6}}>
        <Pill size={23}>Convulsive seizures carry the highest SUDEP risk. This is where ICTRA works best.</Pill>
      </Rise>
      <Rise p={s.on(2)} style={{marginTop: 10}}>
        <Card style={{padding: '12px 28px'}}>
          <div style={{display: 'flex', alignItems: 'baseline', fontSize: 21, fontWeight: 700, letterSpacing: 1.2, color: C.muted}}>
            <div style={{flex: 1}}>LOCKED TEST: SEIZURES CAUGHT</div><div style={{width: 110, textAlign: 'right'}}>per patient</div><div style={{width: 120, textAlign: 'right'}}>in total</div>
          </div>
          {/* RESULTS.md v02g model C subgroups, per patient (pooled): FBTC 0.774 (18/22), focal motor 0.322 (8/54), focal non-motor 0.167 (3/75), unknown motor 0.000 (0/30). */}
          {[
            ['Convulsive', 77, C.teal, '18 of 22'],
            ['Focal motor', 32, C.eeg, '8 of 54'],
            ['Focal non-motor', 17, C.alert, '3 of 75'],
            ['Motor status unknown', 0, C.alert, '0 of 30'],
          ].map(([lab, v, c, tot], i) => {
            const p = s.on(2, 8 + i * 8, 60);
            return (
              <div key={lab as string} style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 5}}>
                <div style={{width: 270, fontSize: 25, fontWeight: 600}}>{lab}</div>
                <div style={{flex: 1, height: 20, borderRadius: 10, background: 'rgba(20,38,46,0.10)', overflow: 'hidden'}}>
                  <div style={{width: `${(v as number) * p}%`, height: '100%', borderRadius: 10, background: c as string}} />
                </div>
                <CountUp to={v as number} p={p} suffix="%" style={{width: 94, textAlign: 'right', fontSize: 34, color: c as string}} />
                <div style={{width: 120, textAlign: 'right', fontSize: 24, color: C.muted, fontWeight: 600}}>{tot}</div>
              </div>
            );
          })}
          <div style={{fontSize: 22, color: C.ink, fontWeight: 600, marginTop: 10}}>All 181 seizures: 33% per patient (29 detected in total) at 0.23 false alarms a day. EEG only: 27% (28 in total) at 0.86.</div>
        </Card>
      </Rise>      <Note style={{fontSize: 20, color: C.ink, fontWeight: 600}}>ICTRA has two versions. Offline (shown): 18 of 22 convulsive, 0.23 false alarms a day. Real-time, as a wearable must run: 20 of 22, 0.99 a day.</Note>
    </>
  );
};

export const P8: React.FC<SceneProps> = ({seg}) => {
  const s = useSteps(seg.steps);
  const a = 1 - s.on(1);
  const b = Math.min(s.on(1), 1 - s.on(2));
  const c = Math.min(s.on(2), 1 - s.on(3));
  const d = s.on(3);
  return (
    <>
      <Layer p={a}>
        <Tag>Where we are</Tag>
        <Headline text="A research prototype, not a medical device" from={6} size={62} style={{marginTop: 14}} />
        <div style={{position: 'absolute', top: 220, left: 0, right: 0, height: 560, borderRadius: 34, overflow: 'hidden', background: '#fff', boxShadow: '0 40px 80px -40px rgba(20,38,46,0.6)'}}>
          <HeldVideo name="intro.mp4" ss={0} clipDur={4.04} />
        </div>
        <Note>Concept animation of the proposed patch (AI-generated).</Note>
      </Layer>
      <Layer p={b}>
        <Photo src="p8-bedside-hub.jpg" shade={0.72}>
          <Tag color={C.glow}>Why we are careful</Tag>
          <Headline text="No alert does not mean no seizure" from={s.start(1) + 6} size={84} color="#fff" style={{marginTop: 24}} />
          <Rise p={s.on(1, 30)} style={{marginTop: 30, fontSize: 36, lineHeight: 1.35, color: 'rgba(255,255,255,0.9)', width: 900}}>
            A missed seizure can give a family false reassurance. We report what the results show, and what they do not.
          </Rise>
          <Credit>Concept render (AI-generated)</Credit>
        </Photo>
      </Layer>
      <Layer p={c}>
        <Tag>Next steps</Tag>
        <Headline text="Next steps, and the limits we know" from={s.start(2) + 4} size={64} style={{marginTop: 14}} />
        <div style={{display: 'flex', gap: 24, marginTop: 26}}>
          {[
            ['More seizure types', 'Improve detection of non-convulsive seizures'],
            ['More patient groups', 'Test on recordings from other hospitals'],
            // data/raw/ds005873/README: 125 patients with refractory focal epilepsy from 5 European epilepsy monitoring units.
            ['Who it may not fit', 'Hospital data from 5 European centres, focal epilepsy only. Untested at home.'],
          ].map(([h, t], i) => (
            <Rise key={h} p={s.on(2, 10 + i * 10)} style={{flex: 1}}>
              <Card accent={i === 2 ? C.alert : C.teal} style={{padding: '16px 22px', height: 284}}>
                <div style={{width: 54, height: 54, borderRadius: 27, background: i === 2 ? C.alert : C.teal, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 800}}>{i + 1}</div>
                <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 38, marginTop: 12}}>{h}</div>
                <div style={{fontSize: 20, color: C.muted, marginTop: 4, lineHeight: 1.25}}>{t}</div>
              </Card>
            </Rise>
          ))}
        </div>
        {/* README of ds005873: 5 European EMUs, focal epilepsy, presurgical admissions, Leuven the only paediatric centre.
            RESULTS.md v11 C: 0.99 FA/24h. */}
        <div style={{position: 'absolute', top: 478, left: 0, right: 0}}>
          <div style={{fontSize: 21, fontWeight: 700, letterSpacing: 2, color: C.muted, opacity: s.on(2, 30)}}>RISKS TO DESIGN FOR</div>
          {[
            'Alarm fatigue: at 0.99 false alarms a day (real-time model), a caregiver would get about one false alarm every day, some of them at night.',
            "Privacy: continuous body signals and the caregiver log are health data, and should stay under the family's control.",
          ].map((txt, k2) => (
            <Rise key={k2} p={s.on(2, 36 + k2 * 12)} style={{marginTop: 14}}>
              <Card accent={C.alert} style={{padding: '18px 26px', fontSize: 28, fontWeight: 600, lineHeight: 1.3}}>{txt}</Card>
            </Rise>
          ))}
        </div>
      </Layer>
      <Layer p={d}>
        <Photo src="p12-asleep-ear-patch.jpg" shade={0.82} pos="35% 50%">
          <Headline text="ICTRA" from={s.start(3) + 4} size={170} color="#fff" />
          <Rise p={s.on(3, 14)} style={{fontSize: 42, fontWeight: 500, lineHeight: 1.3, color: '#fff', width: 900, marginTop: 6}}>
            The hope: a more reliable record between doctors' appointments, starting with convulsive seizures
          </Rise>
          <Rise p={s.on(3, 26)} style={{marginTop: 28}}>
            <Pill color="#e7a56b" filled={false} size={28}>Research prototype. Not a medical device.</Pill>
          </Rise>
          <Rise p={s.pop(3, 36)} style={{position: 'absolute', right: 54, bottom: 90, padding: 14, background: '#fff', borderRadius: 24}}>
            <Img src={img('qr.png')} style={{width: 230, height: 230, display: 'block'}} />
          </Rise>
          <Rise p={s.on(3, 36)} style={{position: 'absolute', left: 54, bottom: 100, fontSize: 52, fontWeight: 700, color: '#fff'}}>ictra.vercel.app</Rise>
          <Credit>Concept render (AI-generated)</Credit>
        </Photo>
      </Layer>
    </>
  );
};

export {Arrow};

/** Opening hook: the statistic, where the team took it, and the reveal. Full frame. */
export const P0: React.FC<SceneProps> = ({seg}) => {
  const s = useSteps(seg.steps);
  const f = useCurrentFrame();
  const ho = (i: number, d: number) => interpolate(s.since(i), [d, d + 9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const a = 1 - ho(1, 0);
  const b = Math.min(ho(1, 8), 1 - ho(2, 0));
  const c = ho(2, 8);
  const sweep = Math.min(1, f / Math.max(1, s.start(1)));
  const R = 250;
  const circ = 2 * Math.PI * R;
  return (
    <div style={{position: 'absolute', inset: 0, background: C.dark, overflow: 'hidden'}}>
      <Layer p={a}>
        {/* Real pages cited on the project website: WHO fact sheet, SFU News, CJNS, Scientific Data, Epilepsia Open (Swinnen 2026). */}
        {[
          ['who-key-facts.jpg', 1040, -40, 5, 0],
          ['sfu-bc-epilepsy-2025.jpg', 1340, 420, -4, 6],
          ['cjns-disparities-2024.jpg', 640, 560, 3, 12],
          ['nature-seizeit2-2025.jpg', -120, 520, -5, 18],
          ['epilepsia-open-seizeit2-study-2026.jpg', -160, -60, 4, 24],
        ].map(([src, x, y, rot, d]) => {
          const p = s.on(0, d as number, 40);
          return (
            <Img key={src as string} src={staticFile(`img/news/${src}`)} style={{position: 'absolute', left: (x as number) - f * 0.5, top: (y as number) + (1 - p) * 80 - f * 0.25, width: 760, borderRadius: 14, transform: `rotate(${rot}deg)`, opacity: 0.9 * p, boxShadow: '0 40px 80px -30px rgba(0,0,0,0.9)'}} />
          );
        })}
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 60% at 50% 48%, rgba(7,13,17,0.93) 0%, rgba(7,13,17,0.80) 60%, rgba(7,13,17,0.55) 100%)'}} />
        <svg width={620} height={620} style={{position: 'absolute', left: 150, top: 200}}>
          <circle cx={310} cy={310} r={R} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth={18} />
          <circle cx={310} cy={310} r={R} fill="none" stroke={C.glow} strokeWidth={18} strokeLinecap="round" strokeDasharray={`${circ * sweep} ${circ}`} transform="rotate(-90 310 310)" />
          {Array.from({length: 12}).map((_, i) => (
            <line key={i} x1={310} y1={90} x2={310} y2={i % 3 === 0 ? 118 : 106} stroke="rgba(255,255,255,0.45)" strokeWidth={4} transform={`rotate(${i * 30} 310 310)`} />
          ))}
          <text x={310} y={300} textAnchor="middle" fontFamily={SERIF} fontWeight={600} fontSize={170} fill="#fff">4</text>
          <text x={310} y={372} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={40} fill={C.glow} letterSpacing={6}>MINUTES</text>
        </svg>
        <div style={{position: 'absolute', left: 860, top: 330, width: 960}}>
          <Headline text="Every four minutes," from={2} size={104} color="#fff" />
          <Headline text="epilepsy takes a life." from={26} size={104} color={C.glow} />
        </div>
        <div style={{position: 'absolute', left: 860, top: 640, fontFamily: SANS, fontSize: 26, lineHeight: 1.4, width: 960, color: 'rgba(255,255,255,0.82)'}}>
          {/* 126 055 deaths (95% UI 118 632 to 135 517) in 2016: one every 4.2 minutes. */}
          About 126,000 epilepsy deaths worldwide in 2016. Source: GBD 2016 Epilepsy Collaborators, Lancet Neurol 2019;18:357-375.
        </div>
      </Layer>
      <Layer p={b}>
        <div style={{position: 'absolute', inset: 0}}>
          <HeldVideo name="edc183df9dd6a053f376b9a91b59edaf.mp4" ss={0.4} clipDur={7.2} />
        </div>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(8,14,18,0.82) 0%, rgba(8,14,18,0.25) 55%, rgba(8,14,18,0.6) 100%)'}} />
        <div style={{position: 'absolute', left: 96, top: 120, width: 900}}>
          <Tag color={C.glow}>We took the problem to</Tag>
          <Headline text="Parliament Hill" from={s.start(1) + 3} size={130} color="#fff" style={{marginTop: 18}} />
          <div style={{display: 'flex', gap: 16, marginTop: 26, flexWrap: 'wrap'}}>
            {/* The team's own words: presented on Parliament Hill in Ottawa, at the office of the Hon. Gregor Robertson, and in our own community. */}
            {['Presented in Ottawa', 'Office of the Hon. Gregor Robertson, MP', 'And in our own community'].map((t, i) => (
              <Rise key={t} p={s.pop(1, 14 + i * 6)} dy={18}>
                <Pill size={28} color={C.teal}>{t}</Pill>
              </Rise>
            ))}
          </div>
        </div>
        {[
          ['ffb2d695e1108dff153f63ab90b36164.jpg', 1090, 110, -4, '50% 25%'],
          ['8838c950b015572e1294cdf638badd43.jpg', 1420, 330, 3, '55% 40%'],
          ['2d7baa7b763111dc4b5dce990b289171.jpg', 1060, 520, 2, '40% 50%'],
        ].map(([src, x, y, rot, pos], i) => {
          const p = s.pop(1, 6 + i * 7);
          return (
            <div key={src as string} style={{position: 'absolute', left: x as number, top: y as number, width: 420, height: 330, padding: 12, background: '#fff', borderRadius: 14, boxShadow: '0 40px 70px -30px rgba(0,0,0,0.9)', transform: `rotate(${(rot as number) * p}deg) scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 1.6)}}>
              <Img src={staticFile(`clips/${src}`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos as string, borderRadius: 8, display: 'block'}} />
            </div>
          );
        })}
        <div style={{position: 'absolute', right: 96, top: 40, fontFamily: SANS, fontSize: 20, color: 'rgba(255,255,255,0.7)'}}>Statistic: about 126,000 epilepsy deaths worldwide in 2016 (GBD 2016 Epilepsy Collaborators, Lancet Neurol 2019).</div>
      </Layer>
      <Layer p={c}>
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(140deg, ${C.teal} 0%, #0a3a48 55%, #06222b 100%)`}} />
        <div style={{position: 'absolute', left: 96, top: 250, width: 900}}>
          <Tag color={C.glow}>This is what we built</Tag>
          <Headline text="ICTRA" from={s.start(2) + 4} size={260} color="#fff" style={{marginTop: 6, letterSpacing: -4}} />
          <Rise p={s.on(2, 16)} style={{fontFamily: SANS, fontSize: 40, fontWeight: 500, color: 'rgba(255,255,255,0.92)', lineHeight: 1.3, width: 820}}>
            Seizure detection from four body signals, read by one learned model.
          </Rise>
          <Rise p={s.on(2, 26)} style={{marginTop: 22}}>
            <Pill color={C.glow} filled={false} size={26}>Research prototype. Not a medical device.</Pill>
          </Rise>
        </div>
        <Rise p={s.pop(2, 8)} dy={0} style={{position: 'absolute', left: 1060, top: 250, width: 760, height: 428, borderRadius: 34, overflow: 'hidden', background: '#fff', boxShadow: '0 50px 100px -40px rgba(0,0,0,0.8)'}}>
          <Sequence from={s.start(2)} layout="none">
            <HeldVideo name="intro.mp4" ss={0} clipDur={4.04} />
          </Sequence>
        </Rise>
        <div style={{position: 'absolute', left: 1060, top: 694, fontFamily: SANS, fontSize: 20, color: 'rgba(255,255,255,0.65)'}}>Concept animation of the proposed patch (AI-generated)</div>
      </Layer>
    </div>
  );
};


/** Closing card: holds after the last word while the music fades. Full frame. */
export const End: React.FC<SceneProps> = () => {
  const f = useCurrentFrame();
  const on = (d: number) => Math.min(1, Math.max(0, (f - d) / 12));
  return (
    <div style={{position: 'absolute', inset: 0, background: `linear-gradient(140deg, ${C.teal} 0%, #0a3a48 55%, #06222b 100%)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', opacity: on(0), transform: `scale(${0.96 + 0.04 * on(0)})`}}>
        <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 250, lineHeight: 1, color: '#fff', letterSpacing: -4}}>ICTRA</div>
        <div style={{fontFamily: SANS, fontSize: 40, fontWeight: 500, color: 'rgba(255,255,255,0.92)', marginTop: 18}}>Seizure detection from four body signals</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 44, opacity: on(8)}}>
        <div style={{padding: 10, background: '#fff', borderRadius: 18}}>
          <Img src={img('qr.png')} style={{width: 150, height: 150, display: 'block'}} />
        </div>
        <div style={{fontFamily: SANS, color: '#fff'}}>
          <div style={{fontSize: 46, fontWeight: 700}}>ictra.vercel.app</div>
          <div style={{fontSize: 28, fontWeight: 500, color: C.glow, marginTop: 8}}>Tiffany, Helena, Carina, Constance</div>
          <div style={{fontSize: 24, color: 'rgba(255,255,255,0.75)', marginTop: 6}}>WAICY 2026, AI Showcase. Research prototype, not a medical device.</div>
        </div>
      </div>
    </div>
  );
};

/** Title card between the two halves of the combined video. Full frame. */
export const Next: React.FC<SceneProps> = () => {
  const f = useCurrentFrame();
  const on = (d: number) => Math.min(1, Math.max(0, (f - d) / 12));
  return (
    <div style={{position: 'absolute', inset: 0, background: `linear-gradient(140deg, ${C.teal} 0%, #0a3a48 55%, #06222b 100%)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: on(0), transform: `translateY(${(1 - on(0)) * 24}px)`}}>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: C.glow}}>ICTRA</div>
        <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 190, lineHeight: 1.05, color: '#fff', letterSpacing: -3, marginTop: 14}}>Project Demo</div>
        <div style={{width: 160 * on(6), height: 6, borderRadius: 3, background: C.glow, margin: '26px auto 0'}} />
        <div style={{fontFamily: SANS, fontSize: 40, fontWeight: 500, color: 'rgba(255,255,255,0.9)', marginTop: 26, opacity: on(10)}}>How the system works</div>
      </div>
    </div>
  );
};