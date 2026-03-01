import fs from 'node:fs/promises';
import path from 'node:path';

export async function createTTS(script, cfg) {
  const key = process.env.KIE_API_KEY;
  if (!key) throw new Error('KIE_API_KEY fehlt');

  const create = await fetch('https://api.kie.ai/api/v1/jobs/createTask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: cfg.kieTtsModel,
      input: {
        language_code: 'de',
        stability: 0.5,
        dialogue: [{ text: script, voice: cfg.kieVoiceId }]
      }
    })
  });
  if (!create.ok) throw new Error(`Kie createTask Fehler ${create.status}`);
  const createJson = await create.json();
  const taskId = createJson?.data?.taskId;
  if (!taskId) throw new Error('Kie taskId fehlt');

  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    const st = await fetch(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`, {
      headers: { Authorization: `Bearer ${key}` }
    });
    const j = await st.json();
    const state = j?.data?.state;
    if (state === 'fail') throw new Error(`Kie fehlgeschlagen: ${j?.data?.failMsg || 'unknown'}`);
    if (state === 'success') {
      const resultJson = JSON.parse(j?.data?.resultJson || '{}');
      const url = resultJson?.resultUrls?.[0];
      if (!url) throw new Error('Kie result URL fehlt');

      const audioRes = await fetch(url);
      const audioBuffer = Buffer.from(await audioRes.arrayBuffer());
      const out = path.join(cfg.outputDir, `voice_${Date.now()}.mp3`);
      await fs.mkdir(path.dirname(out), { recursive: true });
      await fs.writeFile(out, audioBuffer);
      return out;
    }
  }
  throw new Error('Kie Timeout beim Polling');
}
