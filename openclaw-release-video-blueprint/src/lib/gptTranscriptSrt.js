import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { validatePlanOrder, writeTaggedSrt } from './srtPlan.js';

const execFileAsync = promisify(execFile);

export async function buildTaggedSrtFromGpt({ audioPath, markers, outPath }) {
  const apiKey = await getOpenAiKey();
  if (!apiKey) throw new Error('OPENAI_API_KEY fehlt für GPT-Transkript');

  const tr = await transcribeWithTiming(audioPath, apiKey);
  const duration = Number(tr.duration || 0) || (await probeAudioDurationSec(audioPath));

  const segments = Array.isArray(tr.segments) ? tr.segments : [];
  const starts = {
    ch1: findPhraseStart(segments, markers.ch1) ?? findPhraseStart(segments, markers.changesLead),
    ch2: findPhraseStart(segments, markers.ch2),
    ch3: findPhraseStart(segments, markers.ch3),
    fixesLead: findPhraseStart(segments, markers.fixesLead),
    fx1: findPhraseStart(segments, markers.fx1),
    fx2: findPhraseStart(segments, markers.fx2),
    cta: findPhraseStart(segments, markers.cta)
  };

  // deterministic fallbacks if phrase matching misses
  const d = Math.max(8, duration);
  const fallback = {
    ch1: d * 0.16,
    ch2: d * 0.30,
    ch3: d * 0.44,
    fixesLead: d * 0.58,
    fx1: d * 0.66,
    fx2: d * 0.78,
    cta: d * 0.88
  };

  const t = {
    ch1: starts.ch1 ?? fallback.ch1,
    ch2: starts.ch2 ?? fallback.ch2,
    ch3: starts.ch3 ?? fallback.ch3,
    fixesLead: starts.fixesLead ?? fallback.fixesLead,
    fx1: starts.fx1 ?? fallback.fx1,
    fx2: starts.fx2 ?? fallback.fx2,
    cta: starts.cta ?? fallback.cta
  };

  // monotonic guard
  const ordered = [t.ch1, t.ch2, t.ch3, t.fixesLead, t.fx1, t.fx2, t.cta].sort((a, b) => a - b);
  const [ch1, ch2, ch3, fixesLead, fx1, fx2, cta] = ordered;

  const plan = [
    { tag: 'INTRO', start: 0, end: ch1 },
    { tag: 'CH1', start: ch1, end: ch2 },
    { tag: 'CH2', start: ch2, end: ch3 },
    { tag: 'CH3', start: ch3, end: fixesLead },
    { tag: 'FX_TITLE', start: fixesLead, end: fx1 },
    { tag: 'FX1', start: fx1, end: fx2 },
    { tag: 'FX2', start: fx2, end: cta },
    { tag: 'CTA', start: cta, end: duration }
  ].map((s) => ({ ...s, start: Math.max(0, s.start), end: Math.max(s.start + 0.2, s.end) }));

  validatePlanOrder(plan);
  await writeTaggedSrt(outPath, plan);
  return { plan, duration };
}

async function transcribeWithTiming(audioPath, apiKey) {
  // 1) GPT transcript text (for robustness in newer models)
  const gptCmd = `curl -sS https://api.openai.com/v1/audio/transcriptions -H "Authorization: Bearer ${apiKey}" -F model=gpt-4o-mini-transcribe -F response_format=json -F file=@${shellEscape(audioPath)}`;
  const { stdout: gptOut } = await execFileAsync('bash', ['-lc', gptCmd], { maxBuffer: 10 * 1024 * 1024 });
  const gpt = JSON.parse(gptOut || '{}');
  if (gpt.error) throw new Error(`OpenAI Transkript Fehler: ${gpt.error.message || 'unknown'}`);

  // 2) Timing fallback via whisper-1 (timestamps needed for precise cues)
  const wCmd = `curl -sS https://api.openai.com/v1/audio/transcriptions -H "Authorization: Bearer ${apiKey}" -F model=whisper-1 -F response_format=verbose_json -F timestamp_granularities[]=segment -F file=@${shellEscape(audioPath)}`;
  const { stdout: wOut } = await execFileAsync('bash', ['-lc', wCmd], { maxBuffer: 10 * 1024 * 1024 });
  const w = JSON.parse(wOut || '{}');
  if (w.error) throw new Error(`OpenAI Timing Fehler: ${w.error.message || 'unknown'}`);

  return {
    text: gpt.text || w.text || '',
    duration: w.duration || 0,
    segments: w.segments || []
  };
}

function findPhraseStart(segments, phrase) {
  if (!phrase) return null;
  const n = norm(phrase);
  for (const s of segments) {
    const txt = norm(s.text || '');
    if (txt.includes(n) || n.includes(txt.slice(0, Math.min(28, txt.length)))) {
      return Number(s.start);
    }
  }
  return null;
}

function norm(t) {
  return String(t)
    .toLowerCase()
    .replace(/[ä]/g, 'ae')
    .replace(/[ö]/g, 'oe')
    .replace(/[ü]/g, 'ue')
    .replace(/[ß]/g, 'ss')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function shellEscape(p) {
  return `'${String(p).replace(/'/g, `'"'"'`)}'`;
}

async function getOpenAiKey() {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY;
  const p = '/home/Benny/.config/clawdbot/secrets/openai_realtime.env';
  if (!fs.existsSync(p)) return null;
  const raw = fs.readFileSync(p, 'utf8');
  const m = raw.match(/OPENAI_API_KEY\s*=\s*"?([^"\n]+)"?/);
  return m?.[1] || null;
}

async function probeAudioDurationSec(audioPath) {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v', 'error',
    '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1',
    path.resolve(audioPath)
  ]);
  const n = Number((stdout || '').trim());
  return Number.isFinite(n) && n > 0 ? n : 30;
}
