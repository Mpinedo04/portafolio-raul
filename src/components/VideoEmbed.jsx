'use client';
import { useState } from 'react';
import styles from './VideoEmbed.module.css';
import { stripStega } from '@/lib/normalize';
import { getYouTubeId, getVimeoData, youTubePoster } from '@/lib/video';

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
  const poster = thumbnail || youTubePoster(ytId);
  const playLabel = title ? `Reproducir vídeo: ${title}` : 'Reproducir vídeo';

  // Vimeo sin miniatura necesita el reproductor para mostrar su portada.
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
