// Render check stills: node stills.mjs <Composition> <outDir> <frame> [<frame> ...]
// Bundles once and reuses one browser for every frame. STILL_SCALE (default 0.5) sets the output size.
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const [id, outDir, ...frames] = process.argv.slice(2);
const scale = Number(process.env.STILL_SCALE ?? 0.5);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browser = await openBrowser('chrome');
const composition = await selectComposition({serveUrl, id, puppeteerInstance: browser});
for (const f of frames) {
  const output = path.join(outDir, `${id}_${String(f).padStart(5, '0')}.jpg`);
  for (let attempt = 1; ; attempt++) {
    try {
      await renderStill({composition, serveUrl, output, frame: Number(f), scale, imageFormat: 'jpeg', jpegQuality: 85, puppeteerInstance: browser, timeoutInMilliseconds: 120000});
      break;
    } catch (e) {
      if (attempt >= 3) throw e;
    }
  }
  console.log('still', f);
}
await browser.close({silent: true});
process.exit(0);
