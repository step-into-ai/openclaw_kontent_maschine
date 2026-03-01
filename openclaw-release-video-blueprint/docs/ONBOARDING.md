# Onboarding (für andere OpenCLAW-Instanzen)

Dieses Skill benötigt je nach gewähltem Setup bis zu 3 API-Zugänge:

1. **OpenRouter** (für Zusammenfassung, Skript, YouTube-Metadaten)
2. **Kie.ai** (für TTS-Audio)
3. **OpenAI** (optional, für transcript-basiertes SRT-Timing)

## KI-Auswahl (Empfehlung)

- **Stack A (Empfohlen / beste Qualität):** OpenRouter + Kie.ai + OpenAI
- **Stack B (ohne OpenAI):** OpenRouter + Kie.ai (SRT fallback)

## Pflichtdaten

- `OPENROUTER_API_KEY`
- `KIE_API_KEY`
- `KIE_VOICE_ID`
- `TELEGRAM_CHAT_ID`
- `OPENCLAW_LOGO_PATH`

## Optional

- YouTube Upload (Refresh Token Mode):
  - `YOUTUBE_CLIENT_ID`
  - `YOUTUBE_CLIENT_SECRET`
  - `YOUTUBE_REFRESH_TOKEN`

## Schnellstart

```bash
cd skills/openclaw-release-video
bash scripts/onboard.sh
npm install
node src/index.js --force
```

`onboard.sh` fragt dich interaktiv nach deiner KI-Konfiguration und schreibt daraus eine lokale `.env`.
