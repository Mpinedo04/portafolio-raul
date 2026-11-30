'use client';
import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Camera, X, ChevronLeft, ChevronRight, PlayCircle, Grid } from 'lucide-react';
import styles from './BtsGallery.module.css';
import VideoEmbed from './VideoEmbed';
import { urlForOptimized } from '@/sanity/lib/image';

const FALLBACK_THUMB =
  'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=2025&auto=format&fit=crop';

export default function BtsGallery({ items = [] }) {
  const validItems = useMemo(
    () =>
      (Array.isArray(items) ? items : []).filter((item) => {
        if (!item) return false;
        if (item._type === 'youtubeVideo') {
          return typeof item.url === 'string' && item.url.trim().length > 0;
        }
        if (item._type === 'image') {
          return Boolean(item.asset || item.url);
        }
        return Boolean(item.url);
      }),
    [items]
  );

  const [viewMode, setViewMode] = useState('hidden'); // 'hidden', 'grid', 'carousel'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMounted, setIsMounted] = useState(false);
  const closeButtonRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (viewMode !== 'hidden') {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [viewMode]);

  // Al abrir el lightbox, el foco entra en el diálogo; al cerrarlo, vuelve al botón.
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (viewMode === 'hidden') {
      if (wasOpenRef.current) triggerRef.current?.focus();
      wasOpenRef.current = false;
    } else {
      wasOpenRef.current = true;
      closeButtonRef.current?.focus();
    }
  }, [viewMode]);

  const itemCount = validItems.length;

  const showNext = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      if (itemCount === 0) return;
      setCurrentIndex((prev) => (prev + 1) % itemCount);
    },
    [itemCount]
  );

  const showPrev = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      if (itemCount === 0) return;
      setCurrentIndex((prev) => (prev - 1 + itemCount) % itemCount);
    },
    [itemCount]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (viewMode === 'hidden') return;
      if (e.key === 'Escape') {
        if (viewMode === 'carousel') setViewMode('grid');
        else setViewMode('hidden');
      }
      if (viewMode === 'carousel') {
        if (e.key === 'ArrowLeft') showPrev();
        if (e.key === 'ArrowRight') showNext();
      }
    },
    [viewMode, showPrev, showNext]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (itemCount === 0) return null;

  const openGallery = () => {
    setViewMode('grid');
  };

  const getImageUrl = (item, options) => {
    if (item?._type === 'image' && item.asset) return urlForOptimized(item, options);
    return item?.url || FALLBACK_THUMB;
  };

  const getThumbnail = (item) => {
    if (item?._type === 'image') {
      return getImageUrl(item, { width: 600, height: 600, quality: 78, fit: 'crop' });
    }
    if (item?._type === 'youtubeVideo' && typeof item.url === 'string') {
      const match = item.url.match(
        /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|live\/|watch\?v=|watch\?.+&v=))([a-zA-Z0-9_-]{11})/
      );
      if (match?.[1]) return `https://i.ytimg.com/vi/${match[1]}/hqdefault.jpg`;
    }
    return FALLBACK_THUMB;
  };

  const safeIndex = Math.min(currentIndex, itemCount - 1);
  const currentItem = validItems[safeIndex];
  const currentImageUrl =
    currentItem?._type === 'image'
      ? getImageUrl(currentItem, { width: 1600, quality: 84 })
      : currentItem?.url;

  return (
    <>
      {/* Trigger Button */}
      <button
        type="button"
        ref={triggerRef}
        className={styles.triggerBtn}
        onClick={openGallery}
        aria-label="Ver Galería Behind The Scenes"
        title="Galería Behind The Scenes"
      >
        <Camera size={20} />
        <span className={styles.btnText}>VER GALERÍA</span>
      </button>

      {/* Lightbox Modal via Portal */}
      {viewMode !== 'hidden' &&
        isMounted &&
        createPortal(
          <div
            className={styles.lightbox}
            onClick={() => setViewMode('hidden')}
            role="dialog"
            aria-modal="true"
            aria-label="Galería detrás de cámaras"
          >
            <div className={styles.topBar}>
              {viewMode === 'carousel' ? (
                <span className={styles.counter} onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className={styles.backToGridBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      setViewMode('grid');
                    }}
                  >
                    <Grid size={18} /> Volver a Galería
                  </button>
                  &nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;{safeIndex + 1} / {itemCount}
                </span>
              ) : (
                <span className={styles.counter}>GALERÍA BTS</span>
              )}
              <button
                type="button"
                ref={closeButtonRef}
                className={styles.closeBtn}
                onClick={(e) => {
                  e.stopPropagation();
                  setViewMode('hidden');
                }}
                aria-label="Cerrar galería"
              >
                <X size={28} />
              </button>
            </div>

            {viewMode === 'grid' && (
              <div className={styles.gridContainer} onClick={(e) => e.stopPropagation()}>
                {validItems.map((item, idx) => (
                  <button
                    type="button"
                    key={item._key || idx}
                    className={styles.thumbnailBox}
                    aria-label={`Abrir elemento ${idx + 1} de la galería`}
                    onClick={() => {
                      setCurrentIndex(idx);
                      setViewMode('carousel');
                    }}
                  >
                    <img src={getThumbnail(item)} alt="" className={styles.thumbImg} loading="lazy" decoding="async" />
                    {item._type === 'youtubeVideo' && (
                      <span className={styles.playIconOverlay}>
                        <PlayCircle size={48} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {viewMode === 'carousel' && currentItem && (
              <>
                <button
                  type="button"
                  className={`${styles.navBtn} ${styles.prevBtn}`}
                  onClick={showPrev}
                  disabled={itemCount <= 1}
                  aria-label="Elemento anterior"
                >
                  <ChevronLeft size={36} />
                </button>

                <div className={styles.contentArea} onClick={(e) => e.stopPropagation()}>
                  {currentItem._type === 'youtubeVideo' ? (
                    <div className={styles.videoWrapper}>
                      <VideoEmbed
                        key={currentItem._key || currentItem.url || safeIndex}
                        url={currentItem.url}
                        title={`Behind The Scenes Video ${safeIndex + 1}`}
                        autoPlayInitial
                      />
                    </div>
                  ) : (
                    <img
                      src={currentImageUrl}
                      alt={`Behind The Scenes ${safeIndex + 1}`}
                      className={styles.slideImage}
                      decoding="async"
                    />
                  )}
                </div>

                <button
                  type="button"
                  className={`${styles.navBtn} ${styles.nextBtn}`}
                  onClick={showNext}
                  disabled={itemCount <= 1}
                  aria-label="Elemento siguiente"
                >
                  <ChevronRight size={36} />
                </button>
              </>
            )}
          </div>,
          document.body
        )}
    </>
  );
}
