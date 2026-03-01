import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';

const execFileAsync = promisify(execFile);

export const BASE_TAGS = ['INTRO', 'CH1', 'CH2', 'CH3', 'FX_TITLE', 'FX1', 'FX2'];

export function validateBullets(bullets) {
  if (!bullets || !Array.isArray(bullets.changes) || !Array.isArray(bullets.fixes)) {
    throw new Error('Ungültige Bullet-Struktur');
  }
  if (bullets.changes.length !== 3) throw new Error('Es müssen exakt 3 Changes sein.');
  if (bullets.fixes.length !== 2) throw new Error('Es müssen exakt 2 Fixes sein.');
}

export async function probeAudioDurationSec(audioPath) {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v', 'error',
    '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1',
    audioPath
  ]);
  const n = Number((stdout || '').trim());
  if (!Number.isFinite(n) || n <= 0) throw new Error('Audio-Dauer konnte nicht bestimmt werden');
  return n;
}

export function buildTaggedPlan(audioDurationSec, includeCta = true) {
  const tags = includeCta ? [...BASE_TAGS, 'CTA'] : [...BASE_TAGS];
  const min = 1.8;
  const weights = tags.map((t) => (t === 'INTRO' || t === 'FX_TITLE' ? 0.8 : t === 'CTA' ? 0.9 : 1.1));
  const weightSum = weights.reduce((a, b) => a + b, 0);

  let cursor = 0;
  const segments = tags.map((tag, i) => {
    const rawDur = (audioDurationSec * weights[i]) / weightSum;
    const dur = Math.max(min, rawDur);
    const start = cursor;
    const end = start + dur;
    cursor = end;
    return { tag, start, end };
  });

  // normalize to exact audio duration
  const scale = audioDurationSec / segments[segments.length - 1].end;
  for (const s of segments) {
    s.start *= scale;
    s.end *= scale;
  }
  segments[segments.length - 1].end = audioDurationSec;
  return segments;
}

export function validatePlanOrder(segments) {
  const allowed = ['INTRO', 'CH1', 'CH2', 'CH3', 'FX_TITLE', 'FX1', 'FX2', 'CTA'];
  const seen = segments.map((s) => s.tag);
  const must = ['INTRO', 'CH1', 'CH2', 'CH3', 'FX_TITLE', 'FX1', 'FX2'];
  for (const m of must) if (!seen.includes(m)) throw new Error(`Tag fehlt: ${m}`);
  const idx = (t) => seen.indexOf(t);
  if (!(idx('INTRO') < idx('CH1') && idx('CH1') < idx('CH2') && idx('CH2') < idx('CH3') && idx('CH3') < idx('FX_TITLE') && idx('FX_TITLE') < idx('FX1') && idx('FX1') < idx('FX2'))) {
    throw new Error('Tag-Reihenfolge ungültig');
  }
  for (const s of segments) {
    if (!allowed.includes(s.tag)) throw new Error(`Unbekannter Tag: ${s.tag}`);
    if (!(s.end > s.start)) throw new Error(`Ungültiges Zeitfenster: ${s.tag}`);
  }
}

function ts(sec) {
  const ms = Math.round(sec * 1000);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const milli = ms % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(milli).padStart(3, '0')}`;
}

export function toTaggedSrt(segments) {
  return segments
    .map((s, i) => `${i + 1}\n${ts(s.start)} --> ${ts(s.end)}\n[${s.tag}]\n`)
    .join('\n');
}

export function parseTaggedSrt(text) {
  const blocks = text.split(/\n\s*\n/g).map((b) => b.trim()).filter(Boolean);
  const out = [];
  for (const b of blocks) {
    const lines = b.split('\n').map((x) => x.trim()).filter(Boolean);
    if (lines.length < 3 || !lines[1].includes('-->')) continue;
    const [a, z] = lines[1].split('-->').map((x) => x.trim());
    const tag = (lines[2].match(/^\[([A-Z0-9_]+)\]$/) || [])[1];
    if (!tag) continue;
    out.push({ tag, start: parseTs(a), end: parseTs(z) });
  }
  return out;
}

function parseTs(v) {
  const m = v.match(/(\d+):(\d+):(\d+),(\d+)/);
  if (!m) return 0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
}

export async function writeTaggedSrt(path, segments) {
  await fs.writeFile(path, toTaggedSrt(segments), 'utf8');
}
