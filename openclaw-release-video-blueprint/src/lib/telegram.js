export async function notifyTelegram(message, videoPath, cfg) {
  // Platzhalter: In OpenCLAW Skill-Run später via message/send integrieren.
  // Diese Node-Version loggt nur lokal, um das Modul testbar zu halten.
  console.log('[Telegram]', { to: cfg.telegramChatId, message, videoPath });
}
