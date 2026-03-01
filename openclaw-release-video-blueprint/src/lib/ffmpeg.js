import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import path from 'node:path';
import fs from 'node:fs/promises';

const execFileAsync = promisify(execFile);

export async function buildVideo({audio, ctx, srtPath, bullets}, cfg) {
  const out = path.join(cfg.outputDir, `openclaw_update_${ctx.version}.mp4`);
  await fs.mkdir(path.dirname(out), {recursive: true});

  const renderScript = path.resolve(path.join(path.dirname(new URL(import.meta.url).pathname), '..', '..', 'remotion', 'render.mjs'));
  const bulletsPath = path.join(cfg.outputDir, `openclaw_update_${ctx.version}.bullets.json`);
  await fs.writeFile(bulletsPath, JSON.stringify(bullets, null, 2), 'utf8');

  const logoFile = await resolveLogoFile(cfg.logoPath);
  let logoName = '';
  if (logoFile) {
    logoName = 'hook_logo.png';
    await fs.copyFile(logoFile, path.join(cfg.outputDir, logoName));
  }

  const args = [
    renderScript,
    '--audio', audio,
    '--srt', srtPath,
    '--bullets', bulletsPath,
    '--version', ctx.version,
    '--out', out,
  ];
  if (logoName) {
    args.push('--logo', logoName);
  }

  await execFileAsync('node', args, {maxBuffer: 10 * 1024 * 1024});
  return out;
}

async function resolveLogoFile(logoPath) {
  if (!logoPath) return null;
  try {
    const st = await fs.stat(logoPath);
    if (st.isFile()) return logoPath;
    if (st.isDirectory()) {
      const files = await fs.readdir(logoPath);
      const pick = files.find((f) => /logo.*\.(png|webp|jpg|jpeg|svg)$/i.test(f)) || files.find((f) => /\.(png|webp|jpg|jpeg|svg)$/i.test(f));
      return pick ? path.join(logoPath, pick) : null;
    }
  } catch {}
  return null;
}
