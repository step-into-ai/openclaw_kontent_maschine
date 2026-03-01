#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="$ROOT/.env"
EXAMPLE="$ROOT/.env.example"

if [[ ! -f "$EXAMPLE" ]]; then
  echo ".env.example fehlt"
  exit 1
fi

cp "$EXAMPLE" "$ENV_FILE"

echo "== OpenCLAW Release Video Skill Onboarding =="
echo
read -r -p "Stack wählen: [1]=OpenRouter+Kie+OpenAI (empfohlen), [2]=OpenRouter+Kie ohne OpenAI: " STACK

read -r -p "OPENROUTER_API_KEY: " OPENROUTER_API_KEY
read -r -p "OPENROUTER_MODEL [google/gemini-2.0-flash-001]: " OPENROUTER_MODEL
OPENROUTER_MODEL=${OPENROUTER_MODEL:-google/gemini-2.0-flash-001}

read -r -p "KIE_API_KEY: " KIE_API_KEY
read -r -p "KIE_VOICE_ID: " KIE_VOICE_ID

read -r -p "Telegram Chat ID (z.B. 6900094799): " TELEGRAM_CHAT_ID
read -r -p "Logo Pfad (z.B. /home/user/logo.png): " OPENCLAW_LOGO_PATH

read -r -p "YouTube Upload aktivieren? [y/N]: " YT
if [[ "${YT,,}" == "y" ]]; then
  read -r -p "YOUTUBE_CLIENT_ID: " YOUTUBE_CLIENT_ID
  read -r -p "YOUTUBE_CLIENT_SECRET: " YOUTUBE_CLIENT_SECRET
  read -r -p "YOUTUBE_REFRESH_TOKEN: " YOUTUBE_REFRESH_TOKEN
  YOUTUBE_ENABLED=true
else
  YOUTUBE_CLIENT_ID=""
  YOUTUBE_CLIENT_SECRET=""
  YOUTUBE_REFRESH_TOKEN=""
  YOUTUBE_ENABLED=false
fi

# OpenAI optional
if [[ "$STACK" == "1" ]]; then
  read -r -p "OPENAI_API_KEY (für transcript-basiertes SRT): " OPENAI_API_KEY
else
  OPENAI_API_KEY=""
fi

python3 - <<PY
from pathlib import Path
p=Path(r"$ENV_FILE")
text=p.read_text(encoding='utf-8')
repl={
 'OPENROUTER_API_KEY=': 'OPENROUTER_API_KEY=$OPENROUTER_API_KEY',
 'OPENROUTER_MODEL=': 'OPENROUTER_MODEL=$OPENROUTER_MODEL',
 'KIE_API_KEY=': 'KIE_API_KEY=$KIE_API_KEY',
 'KIE_VOICE_ID=': 'KIE_VOICE_ID=$KIE_VOICE_ID',
 'TELEGRAM_CHAT_ID=': 'TELEGRAM_CHAT_ID=$TELEGRAM_CHAT_ID',
 'OPENCLAW_LOGO_PATH=': 'OPENCLAW_LOGO_PATH=$OPENCLAW_LOGO_PATH',
 'YOUTUBE_CLIENT_ID=': 'YOUTUBE_CLIENT_ID=$YOUTUBE_CLIENT_ID',
 'YOUTUBE_CLIENT_SECRET=': 'YOUTUBE_CLIENT_SECRET=$YOUTUBE_CLIENT_SECRET',
 'YOUTUBE_REFRESH_TOKEN=': 'YOUTUBE_REFRESH_TOKEN=$YOUTUBE_REFRESH_TOKEN',
 'YOUTUBE_ENABLED=': 'YOUTUBE_ENABLED=$YOUTUBE_ENABLED',
}
for k,v in repl.items():
    lines=[]
    for line in text.splitlines():
        if line.startswith(k):
            lines.append(v)
        else:
            lines.append(line)
    text='\n'.join(lines)+'\n'
if 'OPENAI_API_KEY=' not in text:
    text += f'OPENAI_API_KEY=$OPENAI_API_KEY\n'
else:
    text='\n'.join([f'OPENAI_API_KEY=$OPENAI_API_KEY' if ln.startswith('OPENAI_API_KEY=') else ln for ln in text.splitlines()])+'\n'
p.write_text(text,encoding='utf-8')
PY

chmod 600 "$ENV_FILE"
echo
echo "✅ Onboarding fertig: $ENV_FILE"
echo "Nächster Schritt: npm install && node src/index.js --force"
