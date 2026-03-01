#!/usr/bin/env node
import { loadConfig } from './lib/config.js';
import { getLatestRelease } from './lib/releaseSource.js';
import { readState, writeState, isNewerVersion } from './lib/state.js';
import { buildSummary, buildBulletPack, buildScript, buildYoutubeMeta, buildScriptMarkers } from './lib/openrouter.js';
import { createTTS } from './lib/kieTts.js';
import { buildHookPayload } from './lib/hookPayload.js';
import { captureReleaseVisuals } from './lib/releaseVisuals.js';
import { buildVideo } from './lib/ffmpeg.js';
import { notifyTelegram } from './lib/telegram.js';
import { trimSpeechPauses } from './lib/audioPrep.js';
import { maybePrepareYoutubeUpload } from './lib/youtubeGate.js';
import path from 'node:path';
import { validateBullets } from './lib/srtPlan.js';
import { buildTaggedSrtFromGpt } from './lib/gptTranscriptSrt.js';

const args = new Set(process.argv.slice(2));
const SCRIPT_ONLY = args.has('--script-only');
const FORCE = args.has('--force');

async function run() {
  const cfg = loadConfig();
  const state = await readState(cfg.stateFile);

  const latest = await getLatestRelease(cfg.releasesUrl);
  if (!latest?.version || !latest?.notes) throw new Error('Release Notes fehlen oder unlesbar.');

  if (!FORCE && !isNewerVersion(latest.version, state.lastVersion)) {
    console.log(`Kein neues Release. last=${state.lastVersion} latest=${latest.version}`);
    return;
  }

  const ctx = {
    date: new Date().toLocaleDateString('de-DE'),
    version: latest.version,
    title: 'OpenCLAW Update',
    notes: latest.notes
  };

  const summary = await buildSummary(ctx, cfg);
  const bullets = await buildBulletPack(ctx, cfg);
  validateBullets(bullets);
  const script = await buildScript({ ...ctx, summary, bullets }, cfg);

  if (SCRIPT_ONLY) {
    console.log(script);
    await notifyTelegram(`Skript (OpenCLAW ${ctx.version}):\n\n${script}`, null, cfg);
    return;
  }

  const youtubeMetaRaw = await buildYoutubeMeta({ ...ctx, summary }, cfg);
  const rawAudio = await createTTS(script, cfg);
  const audio = await trimSpeechPauses(rawAudio, cfg.outputDir, ctx.version);

  const srtPath = path.join(cfg.outputDir, `openclaw_update_${ctx.version}.srt`);
  const markers = buildScriptMarkers({ ...ctx, bullets });
  const { plan: srtPlan } = await buildTaggedSrtFromGpt({ audioPath: audio, markers, outPath: srtPath });

  const hookPayload = buildHookPayload(ctx, cfg);
  await captureReleaseVisuals(latest.url, cfg, ctx, bullets);
  const videoPath = await buildVideo({ audio, ctx, srtPath, bullets, hookPayload, srtPlan }, cfg);

  const msg = [
    `OpenCLAW Update-Video für Version ${ctx.version} ist fertig.`,
    `SRT (tag-basiert): ${srtPath}`,
    '',
    'YouTube Titel + Kurzbeschreibung (Vorschlag):',
    youtubeMetaRaw
  ].join('\n');

  await notifyTelegram(msg, videoPath, cfg);
  await maybePrepareYoutubeUpload({ videoPath, ctx, youtubeMetaRaw }, cfg);

  await writeState(cfg.stateFile, { lastVersion: ctx.version, lastRunAt: new Date().toISOString() });
}

run().catch(async (err) => {
  console.error(err);
  if (process.env.TELEGRAM_NOTIFY_ON_ERROR === 'true') {
    await notifyTelegram(`OpenCLAW Update-Workflow Fehler: ${err.message}`, null, loadConfig()).catch(() => {});
  }
  process.exit(1);
});
