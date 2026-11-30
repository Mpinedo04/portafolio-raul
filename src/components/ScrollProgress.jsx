'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import styles from './ScrollProgress.module.css';

export default function ScrollProgress() {
  const barRef = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    let frameId = null;

    const handleScroll = () => {
      if (frameId) return;

      frameId = window.requestAnimationFrame(() => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

        if (barRef.current) {
          barRef.current.style.transform = `scaleX(${progress})`;
        }

        frameId = null;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [pathname]);

  return (
    <div className={styles.scrollProgress}>
      <div ref={barRef} className={styles.scrollBar}></div>
    </div>
  );
}
