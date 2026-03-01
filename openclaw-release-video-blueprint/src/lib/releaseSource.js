export async function getLatestRelease(releasesUrl) {
  const apiUrl = 'https://api.github.com/repos/openclaw/openclaw/releases/latest';

  // 1) API first
  try {
    const r = await fetch(apiUrl, { headers: { 'User-Agent': 'openclaw-release-video-skill' } });
    if (r.ok) {
      const j = await r.json();
      const version = (j.tag_name || '').replace(/^v/i, '');
      const notes = (j.body || '').trim();
      if (version && notes) return { version, notes, url: j.html_url || releasesUrl };
    }
  } catch {}

  // 2) HTML fallback (minimal, robust-ish)
  const html = await fetch(releasesUrl).then((r) => r.text());
  const tagMatch = html.match(/\/releases\/tag\/([^"#?]+)/i);
  const version = tagMatch?.[1]?.replace(/^v/i, '') || null;
  const notes = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

  if (!version || !notes) throw new Error('Konnte neuestes Release nicht zuverlässig lesen.');
  return { version, notes, url: releasesUrl };
}
