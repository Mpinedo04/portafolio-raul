'use client';
import { useState } from 'react';
import styles from './VideoEmbed.module.css';

function stripStega(value) {
  return typeof value === 'string' ? value.replace(/[\u200B-\u200D\uFEFF]/g, '').trim() : '';
}

// Extrae el ID de YouTube (watch, youtu.be, embed, shorts, live).
function getYouTubeId(link) {
  const clean = stripStega(link);
  if (!clean) return null;
  const regExp = /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|live\/|watch\?v=|watch\?.+&v=))([a-zA-Z0-9_-]{11})/;
  const match = clean.match(regExp);
  return match ? match[1] : null;
}

// Extrae ID y hash de privacidad opcional de Vimeo (vimeo.com/123456789[/hash] o ?h=hash).
function getVimeoData(link) {
  const clean = stripStega(link);
  if (!clean) return null;
  const match = clean.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([a-zA-Z0-9]+))?/);
  if (!match) return null;

  let hash = match[2] || null;
  if (!hash) {
    try {
      const parsed = new URL(clean);
      hash = parsed.searchParams.get('h');
    } catch {
      hash = null;
    }
  }

  return { id: match[1], hash };
}

export default function VideoEmbed({ url, title, thumbnail, autoPlayInitial = false }) {
  const [isPlaying, setIsPlaying] = useState(Boolean(autoPlayInitial));
  const cleanUrl = stripStega(url);

  if (!cleanUrl) {
    if (!thumbnail) {
      return (
        <div className={styles.wrapper}>
          <span className={styles.posterFallback} />
        </div>
      );
    }
    return <img src={thumbnail} alt={title || ''} className={styles.thumbnail} loading="lazy" decoding="async" />;
  }

  const ytId = getYouTubeId(cleanUrl);
  const vimeo = getVimeoData(cleanUrl);
  const poster = thumbnail || (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : null);
  const playLabel = title ? `Reproducir vídeo: ${title}` : 'Reproducir vídeo';

  // Fachada "click to play": hasta que el usuario no pulsa, no se carga el iframe
  // (ni cookies de terceros, ni reproductor, ni vídeo).
  const facade = (
    <button type="button" className={styles.facade} onClick={() => setIsPlaying(true)} aria-label={playLabel}>
      {poster ? (
        <img src={poster} alt="" className={styles.thumbnail} loading="lazy" decoding="async" />
      ) : (
        <span className={styles.posterFallback} />
      )}
      <span className={styles.playBtn} aria-hidden="true">▶</span>
    </button>
  );

  if (ytId) {
    return (
      <div className={styles.wrapper}>
        {isPlaying ? (
          <iframe
            src={`https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`}
            title={title || 'Vídeo de YouTube'}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className={styles.iframe}
          />
        ) : facade}
      </div>
    );
  }

  if (vimeo) {
    const showPlayer = isPlaying || !poster;
    const vimeoParams = new URLSearchParams({
      title: '0',
      byline: '0',
      portrait: '0',
    });
    if (vimeo.hash) vimeoParams.set('h', vimeo.hash);
    if (isPlaying) vimeoParams.set('autoplay', '1');

    return (
      <div className={styles.wrapper}>
        {showPlayer ? (
          <iframe
            src={`https://player.vimeo.com/video/${vimeo.id}?${vimeoParams.toString()}`}
            title={title || 'Vídeo de Vimeo'}
            frameBorder="0"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            className={styles.iframe}
          />
        ) : facade}
      </div>
    );
  }

  // Enlace externo si la URL no es de YouTube ni Vimeo (envuelto en .wrapper para mantener 16:9).
  return (
    <div className={styles.wrapper}>
      <a href={cleanUrl} target="_blank" rel="noopener noreferrer" className={styles.fallbackLink} aria-label={playLabel}>
        {poster ? (
          <img src={poster} alt="" className={styles.thumbnail} loading="lazy" decoding="async" />
        ) : (
          <span className={styles.posterFallback} />
        )}
        <span className={styles.playBtn} aria-hidden="true">▶</span>
      </a>
    </div>
  );
}
