# OpenCLAW Release Video Skill (Blueprint)

Share-ready Blueprint für automatische OpenCLAW Update-Videos (9:16):
- täglicher Release-Check
- 3 Changes + 2 Fixes
- TTS-Audio
- transcript-basiertes SRT-Timing
- Remotion Rendering (Intro mit Logo, progressive Bullet-Einflüge, CTA-Outro)
- Telegram Versand
- optionaler YouTube Upload nach Freigabe

## Was ist entfernt?
Dieses Blueprint enthält **keine Secrets**:
- keine `.env` mit Keys
- keine lokalen Token-Dateien
- keine Build-Artefakte

## Installation auf einer anderen OpenCLAW Instanz

```bash
cd skills
# repo klonen oder zip entpacken
cd openclaw-release-video
bash scripts/onboard.sh
npm install
node src/index.js --force
```

## Onboarding / KI-Auswahl

Beim Onboarding wirst du nach folgenden Anbietern gefragt:
- OpenRouter (Text: Summary, Skript, Metadaten)
- Kie.ai (Voice/TTS)
- OpenAI (optional, für genaueres transcript-basiertes SRT)

Details: `docs/ONBOARDING.md`

## Wichtige ENV Felder

Pflicht:
- `OPENROUTER_API_KEY`
- `KIE_API_KEY`
- `KIE_VOICE_ID`
- `TELEGRAM_CHAT_ID`
- `OPENCLAW_LOGO_PATH`

Optional:
- `OPENAI_API_KEY` (Transcript-Timing)
- `YOUTUBE_CLIENT_ID`
- `YOUTUBE_CLIENT_SECRET`
- `YOUTUBE_REFRESH_TOKEN`

## Cron Empfehlung

- täglich 12:00 Europe/Berlin
- Job text: Release prüfen, nur bei neuer Version Video erstellen, in Telegram senden

## Usage

- Testlauf erzwingen: `node src/index.js --force`
- Nur Skript: `node src/index.js --force --script-only`

## Sicherheit

- niemals `.env` commiten
- niemals API-Keys in README/Code hardcoden
- YouTube nur nach expliziter Freigabe auslösen
