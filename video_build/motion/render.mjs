// Render the silent picture track in resumable chunks.
//   node render.mjs bundle <bundleDir>                                  build the bundle once
//   node render.mjs <Composition> <outDir> <chunkFrames> <worker> <workers> <bundleDir>
// Several workers run side by side as separate processes, each with ONE browser tab. Rendering many tabs inside one
// browser stalled at random on this machine (background tabs stopped running their page start-up), while one tab per
// process has been stable. Worker k renders the chunks whose index is k modulo <workers>; finished chunks are skipped.
// Audio (voices + music bed) is built by ../build.py and muxed afterwards with ffmpeg.
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
if (args[0] === 'bundle') {
  const outDir = path.resolve(args[1]);
  fs.rmSync(outDir, {recursive: true, force: true});
  await bundle({entryPoint: path.resolve('src/index.ts'), outDir});
  console.log('bundle ready', outDir);
  process.exit(0);
}

const [id, outDir, chunkArg = '450', workerArg = '0', workersArg = '1', bundleDir] = args;
const chunk = Number(chunkArg);
const worker = Number(workerArg);
const workers = Number(workersArg);
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = bundleDir ? path.resolve(bundleDir) : await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id});
const total = composition.durationInFrames;
const t0 = Date.now();
let index = -1;
for (let a = 0; a < total; a += chunk) {
  index++;
  if (index % workers !== worker) continue;
  const b = Math.min(total, a + chunk) - 1;
  const out = path.resolve(outDir, `${id}_${String(a).padStart(5, '0')}.mp4`);
  if (fs.existsSync(out)) continue;
  const tmp = out + '.part.mp4';
  for (let attempt = 1; ; attempt++) {
    try {
      await renderMedia({
        composition, serveUrl, codec: 'h264', outputLocation: tmp, muted: true, crf: 18, frameRange: [a, b],
        // Tabs per process and the video-frame cache are capped: eight processes with the default 5 GB cache each
        // exhausted memory on this 31 GB machine and every page start-up then timed out.
        concurrency: Number(process.env.RENDER_CONC ?? 1), offthreadVideoCacheSizeInBytes: 1536 * 1024 * 1024,
        timeoutInMilliseconds: 120000, pixelFormat: 'yuv420p', logLevel: 'error',
      });
      fs.renameSync(tmp, out);
      console.log(`${id} w${worker} frames ${a}-${b} ok after ${Math.round((Date.now() - t0) / 1000)}s`);
      break;
    } catch (e) {
      console.log(`${id} w${worker} frames ${a}-${b} attempt ${attempt} failed: ${String(e.message ?? e).split('\n')[0].slice(0, 160)}`);
      if (attempt >= 5) throw e;
    }
  }
}
console.log(`${id} w${worker} done in ${Math.round((Date.now() - t0) / 1000)}s`);
process.exit(0);
