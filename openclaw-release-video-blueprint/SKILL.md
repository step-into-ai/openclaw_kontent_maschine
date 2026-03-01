---
name: openclaw-release-video
summary: Prüft täglich neue OpenCLAW Releases und erzeugt ein kurzes Update-Video (Hook + Voice + Release-Visuals) mit Telegram-Versand und optionalem YouTube-Upload nach Freigabe.
---

# OpenCLAW Release Video Skill

## Zweck
- Täglicher Check auf neue OpenCLAW Versionen
- Bei neuer Version: Release Notes -> DE-Summary/Script -> Audio -> Hook -> Video -> Telegram
- YouTube Upload nur nach expliziter Freigabe

## Trigger
- Geplant via OpenCLAW Cron: täglich 12:00 Europe/Berlin

## Einstieg
- Setup laut `README.md`
- Danach: `node src/index.js run`
