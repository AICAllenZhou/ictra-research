import React from 'react';
import {Composition} from 'remotion';
import {Film} from './Film';
import demoData from './data/demo.json';
import presData from './data/presentation.json';
import {Data} from './lib';
import zhCaptions from './zh.json';
import * as D from './scenes/demo';
import * as P from './scenes/pres';
import {Landscape, LandscapeScene} from './scenes/landscape';

const pres = presData as unknown as Data;
const demo = demoData as unknown as Data;

// Chinese-subtitled variants: same picture and timing, captions replaced line by line with the translations in zh.json.
const withZh = (d: Data, zh: string[]): Data => (zh.length === d.cues.length ? {...d, cues: d.cues.map((c, i) => ({...c, zh: zh[i]}))} : d);
const presZh = withZh(pres, zhCaptions.presentation);
const demoZh = withZh(demo, zhCaptions.demo);

const presProps = (zh: boolean) => <Film data={zh ? presZh : pres} zh={zh} scenes={{P0: P.P0, P0B: D.D0, PL: LandscapeScene as never, P1: P.P1, P2: P.P2, P3: P.P3, P4: P.P4, P4B: P.P4, P5: P.P5, P6: P.P6, P7: P.P7, P8: P.P8, NEXT: P.Next, END: P.End}} bleed={['P0', 'P0B', 'PL', 'P4', 'P4B', 'NEXT', 'END']} pip={['P4', 'P4B', 'P6']} />;
const Presentation: React.FC = () => presProps(false);
const PresentationZH: React.FC = () => presProps(true);
const demoProps = (zh: boolean) => <Film data={zh ? demoZh : demo} zh={zh} scenes={{D0: D.D0, D1: D.D1, D2: D.D2, D3: D.D3, D4: D.D4, D4B: D.D4, D5: D.D5, D6: D.D6, D7: D.D7, D8: D.D8, D9: D.D9, OWN: D.Own, DZ: D.Close, RES: D.Glance, END: P.End}} bleed={['D0', 'D4', 'D4B', 'DZ', 'END']} pip={['D2', 'D4', 'D4B']} />;
const Demo: React.FC = () => demoProps(false);
const DemoZH: React.FC = () => demoProps(true);

export const Root: React.FC = () => (
  <>
    <Composition id="Presentation" component={Presentation} durationInFrames={pres.frames} fps={pres.fps} width={1920} height={1080} />
    <Composition id="PresentationZH" component={PresentationZH} durationInFrames={pres.frames} fps={pres.fps} width={1920} height={1080} />
    <Composition id="DemoZH" component={DemoZH} durationInFrames={demo.frames} fps={demo.fps} width={1920} height={1080} />
    <Composition id="Landscape" component={Landscape} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="Demo" component={Demo} durationInFrames={demo.frames} fps={demo.fps} width={1920} height={1080} />
  </>
);
