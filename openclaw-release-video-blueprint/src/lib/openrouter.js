import fs from 'node:fs';
import path from 'node:path';

async function callOpenRouter(prompt, cfg) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY fehlt');

  const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: cfg.openrouterModel,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4
    })
  });
  if (!r.ok) throw new Error(`OpenRouter Fehler ${r.status}`);
  const j = await r.json();
  return j.choices?.[0]?.message?.content?.trim() || '';
}

function readPrompt(name) {
  const p = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..', 'prompts', name);
  return fs.readFileSync(p, 'utf8');
}

export async function buildSummary(ctx, cfg) {
  const base = readPrompt('summary.prompt.txt');
  return callOpenRouter(`${base}\n\nVersion: ${ctx.version}\nRelease Notes:\n${ctx.notes}`, cfg);
}

export async function buildBulletPack(ctx, cfg) {
  const base = readPrompt('bulletpack.prompt.txt');
  const raw = await callOpenRouter(`${base}\n\nVersion: ${ctx.version}\nRelease Notes:\n${ctx.notes}`, cfg);
  return parseBulletPack(raw);
}

export async function buildScript(ctx) {
  return buildStructuredScript(ctx);
}

export function buildStructuredScript(ctx) {
  const spokenVersion = toGermanSpokenVersion(ctx.version);
  const ch = ctx.bullets.changes;
  const fx = ctx.bullets.fixes;
  const cta = ctx.bullets.cta || 'Wenn du kein Update mehr verpassen willst, folg mir.';

  const lines = [
    `OpenCLAW hat Version ${spokenVersion} herausgebracht.`,
    'Folgende Änderungen sind mit inbegriffen.',
    ch[0],
    ch[1],
    ch[2],
    'Wichtige Fixes sind mit dabei.',
    fx[0],
    fx[1],
    cta
  ];

  return lines.join('\n\n');
}

export function buildScriptMarkers(ctx) {
  const spokenVersion = toGermanSpokenVersion(ctx.version);
  return {
    intro: `OpenCLAW hat Version ${spokenVersion} herausgebracht.`,
    changesLead: 'Folgende Änderungen sind mit inbegriffen.',
    ch1: ctx.bullets.changes[0],
    ch2: ctx.bullets.changes[1],
    ch3: ctx.bullets.changes[2],
    fixesLead: 'Wichtige Fixes sind mit dabei.',
    fx1: ctx.bullets.fixes[0],
    fx2: ctx.bullets.fixes[1],
    cta: ctx.bullets.cta || 'Wenn du kein Update mehr verpassen willst, folg mir.'
  };
}

function toGermanSpokenVersion(version) {
  return String(version)
    .split('.')
    .map((part) => {
      const n = Number(part);
      if (!Number.isFinite(n)) return part;
      return numberToGerman(Math.trunc(n));
    })
    .join(' punkt ')
    .replace(/\s+/g, ' ')
    .trim();
}

function numberToGerman(n) {
  const ones = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
  const teens = ['zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
  const tens = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];

  if (n < 10) return ones[n];
  if (n < 20) return teens[n - 10];
  if (n < 100) {
    const o = n % 10;
    const t = Math.floor(n / 10);
    if (o === 0) return tens[t];
    const oneWord = o === 1 ? 'ein' : ones[o];
    return `${oneWord}und${tens[t]}`;
  }
  if (n < 1000) {
    const h = Math.floor(n / 100);
    const rest = n % 100;
    const hWord = h === 1 ? 'einhundert' : `${ones[h]}hundert`;
    return rest ? `${hWord}${numberToGerman(rest)}` : hWord;
  }
  if (n < 10000) {
    const th = Math.floor(n / 1000);
    const rest = n % 1000;
    const thWord = th === 1 ? 'eintausend' : `${ones[th]}tausend`;
    return rest ? `${thWord}${numberToGerman(rest)}` : thWord;
  }
  return String(n);
}

function parseBulletPack(raw) {
  const fallback = {
    changes: ['Verbesserte Stabilität im Alltag.', 'Schnellere und klarere Abläufe.', 'Bessere Bedienung für Nutzer.'],
    fixes: ['Wichtige Fehler wurden behoben.', 'Zuverlässigkeit wurde erhöht.'],
    cta: 'Wenn du kein Update mehr verpassen willst, folg mir.'
  };

  try {
    const m = raw.match(/\{[\s\S]*\}/);
    const j = JSON.parse(m ? m[0] : raw);
    const changes = Array.isArray(j.changes) ? j.changes.slice(0, 3) : [];
    const fixes = Array.isArray(j.fixes) ? j.fixes.slice(0, 2) : [];
    while (changes.length < 3) changes.push(fallback.changes[changes.length]);
    while (fixes.length < 2) fixes.push(fallback.fixes[fixes.length]);
    return { changes, fixes, cta: j.cta || fallback.cta };
  } catch {
    return fallback;
  }
}

export async function buildYoutubeMeta(ctx, cfg) {
  const base = readPrompt('youtube-meta.prompt.txt');
  return callOpenRouter(`${base}\n\nDatum: ${ctx.date}\nVersion: ${ctx.version}\nSummary:\n${ctx.summary}`, cfg);
}
