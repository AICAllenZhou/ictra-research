// Diagnostic: render a short frame range from the prepared bundle with browser logs on, and time it.
//   node diag.mjs <Composition> <from> <to> <bundleDir>
import {renderMedia, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const [id, a, b, bundleDir] = process.argv.slice(2);
const serveUrl = path.resolve(bundleDir);
const t0 = Date.now();
const stamp = () => `${((Date.now() - t0) / 1000).toFixed(1)}s`;
const composition = await selectComposition({serveUrl, id, onBrowserLog: (l) => console.log(stamp(), 'select-log', l.type, l.text.slice(0, 200))});
console.log(stamp(), 'composition selected', composition.durationInFrames);
try {
  await renderMedia({
    composition, serveUrl, codec: 'h264', outputLocation: path.resolve('out/diag.mp4'), muted: true, frameRange: [Number(a), Number(b)],
    concurrency: 1, timeoutInMilliseconds: 90000, logLevel: 'verbose', dumpBrowserLogs: true,
    onBrowserLog: (l) => console.log(stamp(), 'page-log', l.type, l.text.slice(0, 300)),
    onStart: () => console.log(stamp(), 'render started'),
    onProgress: ({renderedFrames}) => renderedFrames % 10 === 0 && console.log(stamp(), 'frames', renderedFrames),
  });
  console.log(stamp(), 'OK');
} catch (e) {
  console.log(stamp(), 'FAILED', String(e.message ?? e).split('\n')[0].slice(0, 300));
}
process.exit(0);
