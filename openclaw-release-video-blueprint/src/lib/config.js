import fs from 'node:fs';
import path from 'node:path';

export function loadConfig() {
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
  const cfgPath = path.join(root, 'config', 'default.json');
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));

  return {
    releasesUrl: process.env.OPENCLAW_RELEASES_URL || 'https://github.com/openclaw/openclaw/releases',
    stateFile: process.env.STATE_FILE || path.join(root, 'state', 'last_release.json'),
    outputDir: process.env.OUTPUT_DIR || path.join(root, 'out'),
    openrouterModel: process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-001',
    kieTtsModel: process.env.KIE_TTS_MODEL || 'elevenlabs/text-to-dialogue-v3',
    kieVoiceId: process.env.KIE_VOICE_ID || '',
    kieLanguageCode: process.env.KIE_LANGUAGE_CODE || 'de',
    telegramChatId: process.env.TELEGRAM_CHAT_ID || '',
    youtubeApprovalPhrase: process.env.YOUTUBE_APPROVAL_PHRASE || 'auf Youtube posten',
    youtubeEnabled: process.env.YOUTUBE_ENABLED === 'true',
    logoPath: process.env.OPENCLAW_LOGO_PATH || '',
    raw: cfg
  };
}
