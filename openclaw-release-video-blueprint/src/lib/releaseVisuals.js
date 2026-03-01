import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export async function captureReleaseVisuals(releaseUrl, cfg, ctx, bullets) {
  const outDir = path.join(cfg.outputDir, 'release-shots');
  await fs.mkdir(outDir, { recursive: true });

  const py = `
import os, textwrap
from PIL import Image, ImageDraw, ImageFont

W,H=1080,1920
bg=(14,18,26)
fg=(242,246,252)
mut=(170,180,195)
acc=(73,146,255)

version=${JSON.stringify(ctx.version)}
changes=${JSON.stringify(bullets.changes)}
fixes=${JSON.stringify(bullets.fixes)}
outdir=${JSON.stringify(outDir)}
os.makedirs(outdir, exist_ok=True)

f_title=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',72)
f_sub=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',56)
f_body=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',44)
f_small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',30)

def draw(base_title, items, show_n, name):
    img=Image.new('RGB',(W,H),bg)
    d=ImageDraw.Draw(img)
    d.rounded_rectangle((50,50,1030,1870), radius=32, outline=acc, width=3)
    d.text((90,120), 'OpenCLAW', font=f_title, fill=fg)
    d.text((90,220), f'Version {version}', font=f_sub, fill=fg)
    d.text((90,340), base_title, font=f_sub, fill=mut)
    y=470
    for i in range(show_n):
        t=items[i]
        lines=textwrap.wrap(t, width=34)
        for k,ln in enumerate(lines):
            d.text((100 if k==0 else 150, y), ('• ' if k==0 else '') + ln, font=f_body, fill=fg)
            y+=60
        y+=24
    d.text((90,1780), 'OpenCLAW Release Update', font=f_small, fill=mut)
    p=os.path.join(outdir, f'{name}.png')
    img.save(p)
    return p

paths=[]
# Tag-basierte, deterministische Reihenfolge
paths.append('INTRO|' + draw('Changes', changes, 0, 'INTRO'))
paths.append('CH1|' + draw('Changes', changes, 1, 'CH1'))
paths.append('CH2|' + draw('Changes', changes, 2, 'CH2'))
paths.append('CH3|' + draw('Changes', changes, 3, 'CH3'))
paths.append('FX_TITLE|' + draw('Fixes', fixes, 0, 'FX_TITLE'))
paths.append('FX1|' + draw('Fixes', fixes, 1, 'FX1'))
paths.append('FX2|' + draw('Fixes', fixes, 2, 'FX2'))
print('\\n'.join(paths))
`;

  const { stdout } = await execFileAsync('python3', ['-c', py]);
  const taggedAssets = stdout
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((line) => {
      const [tag, file] = line.split('|');
      return { tag, file };
    });

  if (!taggedAssets.length) throw new Error('Konnte keine Visual-Slides erzeugen');
  return { type: 'bullet-slides', taggedAssets, source: releaseUrl };
}
