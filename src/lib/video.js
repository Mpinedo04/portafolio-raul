// Extrae el ID de YouTube (watch, youtu.be, embed, shorts, live).
export function getYouTubeId(link) {
  const regExp = /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|live\/|watch\?v=|watch\?.+&v=))([a-zA-Z0-9_-]{11})/;
  const match = link.match(regExp);
  return match ? match[1] : null;
}

// Extrae ID y hash de privacidad opcional de Vimeo (vimeo.com/123456789[/hash] o ?h=hash).
export function getVimeoData(link) {
  const match = link.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([a-zA-Z0-9]+))?/);
  if (!match) return null;

  let hash = match[2] || null;
  if (!hash) {
    try {
      const parsed = new URL(link);
      hash = parsed.searchParams.get('h');
    } catch {
      hash = null;
    }
  }

  return { id: match[1], hash };
}

export function youTubePoster(id) {
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}
