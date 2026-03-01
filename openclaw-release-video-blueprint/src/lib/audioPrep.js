import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';

const execFileAsync = promisify(execFile);

export async function trimSpeechPauses(inputAudio, outputDir, version) {
  const out = path.join(outputDir, `voice_${version}_trimmed.mp3`);

  await execFileAsync('ffmpeg', [
    '-y',
    '-i', inputAudio,
    '-af', 'silenceremove=start_periods=1:start_silence=0.15:start_threshold=-40dB:stop_periods=-1:stop_silence=0.22:stop_threshold=-40dB',
    '-ar', '44100',
    '-ac', '2',
    out,
  ]);

  return out;
}
