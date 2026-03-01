export async function maybePrepareYoutubeUpload({ videoPath, ctx, youtubeMetaRaw }, cfg) {
  // Harte Regel: Kein Upload ohne Freigabephrase im Chat.
  // Hier nur Vorbereitung + Hinweis.
  if (!cfg.youtubeEnabled) {
    console.log(`[YouTube] deaktiviert. Freigabephrase: "${cfg.youtubeApprovalPhrase}"`);
    return;
  }

  console.log(`[YouTube] Bereit für Upload nach Freigabe: ${videoPath} (Version ${ctx.version})`);
  if (youtubeMetaRaw) console.log(`[YouTube] Meta:\n${youtubeMetaRaw}`);
}
