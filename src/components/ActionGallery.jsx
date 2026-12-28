'use client';
import { useRef, useSyncExternalStore } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCube, EffectCreative, Pagination } from 'swiper/modules';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { urlForOptimized } from '@/sanity/lib/image';

import styles from './ActionGallery.module.css';
import { stripStega } from '@/lib/normalize';

const EFFECT_CONFIGS = {
  cube: {
    type: 'cube',
    cubeEffect: {
      shadow: true,
      slideShadows: true,
      shadowOffset: 20,
      shadowScale: 0.94,
    },
  },
  sweep: {
    type: 'creative',
    creativeEffect: {
      prev: {
        shadow: true,
        translate: ['-120%', 0, -500],
        rotate: [0, 0, -15],
        opacity: 0,
      },
      next: {
        shadow: true,
        translate: ['120%', 0, -500],
        rotate: [0, 0, 15],
        opacity: 0,
      },
    },
  },
  cards: {
    type: 'creative',
    creativeEffect: {
      prev: {
        shadow: true,
        translate: [0, 0, -400],
        rotate: [0, 0, 0],
        opacity: 0.5,
      },
      next: {
        translate: ['100%', 0, 0],
        rotate: [0, 0, 0],
        opacity: 1,
      },
    },
  },
  fade: {
    type: 'creative',
    creativeEffect: {
      prev: {
        opacity: 0,
        translate: [0, 0, -100],
      },
      next: {
        opacity: 0,
        translate: [0, 0, 100],
      },
    },
  },
};

const ALL_MODULES = [EffectCube, EffectCreative, Pagination];

// El servidor desconoce el ancho. Esperar a la hidratación evita montar Swiper dos veces.
const MOBILE_QUERY = '(max-width: 768px)';

function subscribeToWidth(callback) {
  const media = window.matchMedia(MOBILE_QUERY);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

export default function ActionGallery({ photos, effect }) {
  const chunkSize = useSyncExternalStore(
    subscribeToWidth,
    () => (window.matchMedia(MOBILE_QUERY).matches ? 4 : 6),
    () => null,
  );
  const swiperRef = useRef(null);
  if (!chunkSize) return <div className={styles.placeholder} />;

  const chunks = [];
  for (let i = 0; i < photos.length; i += chunkSize) {
    chunks.push(photos.slice(i, i + chunkSize));
  }

  const requested = stripStega(effect);
  const validEffect = Object.hasOwn(EFFECT_CONFIGS, requested) ? requested : 'cube';
  const config = EFFECT_CONFIGS[validEffect];
  const hasMultipleSlides = chunks.length > 1;

  const moveSlide = (direction) => {
    const swiper = swiperRef.current;
    if (!hasMultipleSlides || !swiper || swiper.destroyed || swiper.animating) return;

    if (direction === 'prev') swiper.slidePrev();
    else swiper.slideNext();
  };

  return (
    <div className={styles.carouselWrapper}>
      <div className={styles.swiperContainer}>
        <Swiper
          key={`${validEffect}-${chunkSize}-${chunks.length}`}
          modules={ALL_MODULES}
          effect={config.type}
          grabCursor={true}
          loop={hasMultipleSlides}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          pagination={{
            clickable: true,
            bulletClass: styles.paginationBullet,
            bulletActiveClass: styles.paginationBulletActive,
          }}
          cubeEffect={config.cubeEffect}
          creativeEffect={config.creativeEffect}
          speed={900}
          className={styles.mySwiper}
        >
          {chunks.map((group, index) => (
            <SwiperSlide key={index} className={styles.swiperSlide}>
              <div className={styles.groupGrid}>
                {group.map((photo, i) => (
                  <div key={photo._key || i} className={styles.photoBox}>
                    <img
                      src={urlForOptimized(photo, { width: 500, height: 500, quality: 78, fit: 'crop' })}
                      alt={`Momentos ${index * chunkSize + i + 1}`}
                      className={styles.actionPhoto}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                ))}
                {group.length < chunkSize &&
                  [...Array(chunkSize - group.length)].map((_, i) => (
                    <div key={`empty-${i}`} className={styles.photoBoxEmpty} />
                  ))}
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        <button
          type="button"
          className={`${styles.navArrow} ${styles.prevArrow}`}
          aria-label="Foto anterior"
          disabled={!hasMultipleSlides}
          onClick={() => moveSlide('prev')}
        >
          <ChevronLeft size={24} />
        </button>
        <button
          type="button"
          className={`${styles.navArrow} ${styles.nextArrow}`}
          aria-label="Foto siguiente"
          disabled={!hasMultipleSlides}
          onClick={() => moveSlide('next')}
        >
          <ChevronRight size={24} />
        </button>
      </div>
    </div>
  );
}
