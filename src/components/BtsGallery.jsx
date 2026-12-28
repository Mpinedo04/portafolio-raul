'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import { Camera, X, ChevronLeft, ChevronRight, PlayCircle, Grid } from 'lucide-react';
import { urlForOptimized } from '@/sanity/lib/image';
import { stripStega } from '@/lib/normalize';
import { getYouTubeId, youTubePoster } from '@/lib/video';
import VideoEmbed from './VideoEmbed';
import styles from './BtsGallery.module.css';

function imageUrl(item, options) {
  return item.asset ? urlForOptimized(item, options) : item.url;
}

function ThumbnailGrid({ items, onSelect }) {
  return (
    <div className={styles.gridContainer}>
      {items.map((item, index) => {
        const video = item._type === 'youtubeVideo';
        const thumbnail = video
          ? youTubePoster(getYouTubeId(stripStega(item.url)))
          : imageUrl(item, { width: 600, height: 600, quality: 78, fit: 'crop' });

        return (
          <button
            type="button"
            key={item._key}
            className={styles.thumbnailBox}
            aria-label={`Abrir elemento ${index + 1} de la galería`}
            onClick={() => onSelect(index)}
          >
            {thumbnail && (
              <img src={thumbnail} alt="" className={styles.thumbImg} loading="lazy" decoding="async" />
            )}
            {video && (
              <span className={styles.playIconOverlay}>
                <PlayCircle size={48} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function Slide({ item, number }) {
  if (item._type === 'youtubeVideo') {
    return (
      <div className={styles.videoWrapper}>
        <VideoEmbed url={item.url} title={`Behind The Scenes Video ${number}`} autoPlayInitial />
      </div>
    );
  }
  return (
    <img
      src={imageUrl(item, { width: 1600, quality: 84 })}
      alt={`Behind The Scenes ${number}`}
      className={styles.slideImage}
      decoding="async"
    />
  );
}

function GalleryDialog({ items, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const [index, setIndex] = useState(null);
  const inGrid = index === null;
  const count = items.length;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useLayoutEffect(() => {
    closeRef.current.focus({ preventScroll: true });
  }, [inGrid]);

  function move(step) {
    setIndex((current) => (current + step + count) % count);
  }

  function handleKey(event) {
    if (event.key === 'Tab') {
      const controls = dialogRef.current.querySelectorAll('button:enabled, a[href], iframe');
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.target === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    }
    if (inGrid) return;
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.lightbox}
      aria-label="Galería detrás de cámaras"
      onKeyDown={handleKey}
      onCancel={(event) => {
        event.preventDefault();
        if (inGrid) onClose();
        else setIndex(null);
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.topBar}>
        <span className={styles.counter}>
          {inGrid ? (
            'GALERÍA BTS'
          ) : (
            <>
              <button type="button" className={styles.backToGridBtn} onClick={() => setIndex(null)}>
                <Grid size={18} /> Volver a Galería
              </button>
              <span aria-live="polite">
                {index + 1} / {count}
              </span>
            </>
          )}
        </span>
        <button
          type="button"
          ref={closeRef}
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Cerrar galería"
        >
          <X size={28} />
        </button>
      </div>
      {inGrid ? (
        <ThumbnailGrid items={items} onSelect={setIndex} />
      ) : (
        <>
          <button
            type="button"
            className={`${styles.navBtn} ${styles.prevBtn}`}
            onClick={() => move(-1)}
            disabled={count < 2}
            aria-label="Elemento anterior"
          >
            <ChevronLeft size={36} />
          </button>
          <div className={styles.contentArea}>
            <Slide key={items[index]._key} item={items[index]} number={index + 1} />
          </div>
          <button
            type="button"
            className={`${styles.navBtn} ${styles.nextBtn}`}
            onClick={() => move(1)}
            disabled={count < 2}
            aria-label="Elemento siguiente"
          >
            <ChevronRight size={36} />
          </button>
        </>
      )}
    </dialog>
  );
}

export default function BtsGallery({ items }) {
  const [open, setOpen] = useState(false);
  const validItems = items.filter((item) =>
    item?._type === 'image' ? item.asset || item.url : item?._type === 'youtubeVideo' && stripStega(item.url),
  );
  if (!validItems.length) return null;

  return (
    <>
      <button
        type="button"
        className={styles.triggerBtn}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label="Ver Galería Behind The Scenes"
        title="Galería Behind The Scenes"
      >
        <Camera size={20} />
        <span className={styles.btnText}>VER GALERÍA</span>
      </button>
      {open && <GalleryDialog items={validItems} onClose={() => setOpen(false)} />}
    </>
  );
}
