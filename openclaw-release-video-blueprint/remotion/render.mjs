import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {parseArgs} from 'node:util';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseTaggedSrt, validatePlanOrder} from '../src/lib/srtPlan.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const {values} = parseArgs({
  options: {
    audio: {type: 'string'},
    srt: {type: 'string'},
    bullets: {type: 'string'},
    version: {type: 'string'},
    out: {type: 'string'},
    logo: {type: 'string'},
  },
  strict: true,
});

if (!values.audio || !values.srt || !values.bullets || !values.version || !values.out) {
  console.error('Usage: node remotion/render.mjs --audio <path> --srt <path> --bullets <path> --version <ver> --out <path>');
  process.exit(1);
}

const srtText = readFileSync(values.srt, 'utf8');
const srtPlan = parseTaggedSrt(srtText);
validatePlanOrder(srtPlan);

const bullets = JSON.parse(readFileSync(values.bullets, 'utf8'));
const audioAbs = path.resolve(values.audio);
const audioDir = path.dirname(audioAbs);
const audioFile = path.basename(audioAbs);
const durationSec = srtPlan[srtPlan.length - 1].end;
const fps = 30;
const durationInFrames = Math.ceil(durationSec * fps);

const inputProps = {
  srtPlan,
  bullets,
  version: values.version,
  audioSrc: audioFile,
  logoSrc: values.logo || undefined,
  dateText: new Date().toLocaleDateString('de-DE'),
};

const serveUrl = await bundle({
  entryPoint: path.join(__dirname, 'index.ts'),
  publicDir: audioDir,
});

const composition = await selectComposition({
  serveUrl,
  id: 'ReleaseVideo',
  inputProps,
});

await renderMedia({
  composition: {...composition, durationInFrames},
  serveUrl,
  codec: 'h264',
  pixelFormat: 'yuv420p',
  outputLocation: path.resolve(values.out),
  inputProps,
  onProgress: ({progress}) => process.stdout.write(`\r[remotion] ${Math.round(progress * 100)}%`),
});

process.stdout.write(`\n[remotion] Fertig: ${values.out}\n`);
