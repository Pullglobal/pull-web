const YT_ID = /^[A-Za-z0-9_-]{6,}$/;

// Turns a normal YouTube link into a privacy-enhanced embed URL, or null.
export function toEmbedUrl(youtubeUrl) {
  let url;
  try {
    url = new URL(String(youtubeUrl || ''));
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, '').replace(/^m\./, '');
  let id = null;
  if (host === 'youtu.be') {
    id = url.pathname.slice(1).split('/')[0];
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (url.pathname === '/watch') id = url.searchParams.get('v');
    else {
      const m = url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/);
      if (m) id = m[1];
    }
  }
  return id && YT_ID.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}
