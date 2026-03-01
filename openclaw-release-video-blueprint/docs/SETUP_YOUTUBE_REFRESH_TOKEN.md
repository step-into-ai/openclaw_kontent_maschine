# YouTube Upload mit Refresh Token (headless VM)

Da auf der VM kein Browser läuft, wird der OAuth-Consent einmal extern (PC/Handy) durchgeführt und danach ein Refresh Token hinterlegt.

## Benötigte ENV
- `YOUTUBE_CLIENT_ID`
- `YOUTUBE_CLIENT_SECRET`
- `YOUTUBE_REFRESH_TOKEN`

## Ablauf
1. OAuth Client in Google Cloud anlegen (YouTube Data API v3 aktiviert).
2. Einmaligen Consent-Flow extern ausführen (PC/Handy).
3. Refresh Token in `.env` eintragen.
4. Skill nutzt den Refresh Token für neue Access Tokens.

## Sicherheits-Hinweis
- Tokens niemals in Git committen.
- Bei Leak: sofort in Google Cloud widerrufen und neu erstellen.

## Upload-Regel
- Kein automatischer Upload ohne Freigabephrase im Chat (`auf Youtube posten`).
