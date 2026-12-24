// contact sheet: node freefall/tools/stills.mjs <comp> <t1,t2,…|n>  -> freefall/out/<comp>-sheet.jpg  (one bundle, one browser)
import {bundle} from '@remotion/bundler'; import {selectComposition, renderStill, openBrowser} from '@remotion/renderer'; import path from 'node:path'; import fs from 'node:fs'; import {execFileSync} from 'node:child_process';
const [comp, spec, flag] = process.argv.slice(2), root = path.resolve('freefall'), dir = path.join(root, 'out', comp); fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public'), outDir: path.join(root, 'out', 'bundle-' + comp)});
const inputProps = {mute: true, guides: flag === 'guides'}, browser = await openBrowser('chrome', {chromiumOptions: {gl: 'angle'}}), c = await selectComposition({serveUrl, id: comp, inputProps, puppeteerInstance: browser});
const ts = spec.includes(',') || spec.includes('.') ? spec.split(',').map(Number) : Array.from({length: +spec}, (_, i) => (i + 0.5) * c.durationInFrames / 30 / +spec);
let i = 0; const work = async () => { while (i < ts.length) { const k = i++; await renderStill({serveUrl, composition: c, inputProps, puppeteerInstance: browser, frame: Math.min(c.durationInFrames - 1, Math.round(ts[k] * 30)), output: path.join(dir, String(k).padStart(3, '0') + '.jpeg'), imageFormat: 'jpeg', scale: 0.4}); } };
await Promise.all([work(), work(), work()]); await browser.close({silent: true});
const cols = Math.min(8, ts.length); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(dir, '%03d.jpeg'), '-vf', `scale=300:-1,tile=${cols}x${Math.ceil(ts.length / cols)}:padding=4`, '-frames:v', '1', '-update', '1', path.join(root, 'out', comp + '-sheet.jpg')]);
console.log(comp, 'ok', ts.map((x) => x.toFixed(1)).join(' '));
fs.rmSync(path.join(root, 'out', 'bundle-' + comp), {recursive: true, force: true}); fs.rmSync(dir, {recursive: true, force: true});
