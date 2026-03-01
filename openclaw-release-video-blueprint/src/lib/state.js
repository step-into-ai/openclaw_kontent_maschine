import fs from 'node:fs/promises';
import path from 'node:path';

export async function readState(file) {
  try {
    const raw = await fs.readFile(file, 'utf8');
    return JSON.parse(raw);
  } catch {
    return { lastVersion: null, lastRunAt: null };
  }
}

export async function writeState(file, state) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(state, null, 2));
}

export function isNewerVersion(current, last) {
  if (!last) return true;
  const c = current.split('.').map(Number);
  const l = last.split('.').map(Number);
  for (let i = 0; i < Math.max(c.length, l.length); i++) {
    const a = c[i] || 0;
    const b = l[i] || 0;
    if (a > b) return true;
    if (a < b) return false;
  }
  return false;
}
