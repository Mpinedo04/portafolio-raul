'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const REVEAL_SELECTOR =
  'section, h2, .card, [class*="projectCard"], [class*="equipmentCard"], [class*="projectItem"], [class*="hubCard"], [class*="educationCard"], [class*="courseCard"], [class*="softwareCard"], [class*="infoBlock"], [class*="formCol"], [class*="timelineItem"]';

export default function MouseEffect() {
  const pathname = usePathname();

  // Efecto de brillo que sigue al cursor (montado una sola vez)
  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!canHover || reduceMotion) return;

    let frame = null;
    let latestX = 50;
    let latestY = 50;

    const handleMouseMove = (e) => {
      latestX = (e.clientX / window.innerWidth) * 100;
      latestY = (e.clientY / window.innerHeight) * 100;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        document.documentElement.style.setProperty('--mouse-x', `${latestX}%`);
        document.documentElement.style.setProperty('--mouse-y', `${latestY}%`);
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Scroll-reveal: se vuelve a aplicar en cada cambio de ruta cliente (`pathname`)
  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!canHover || reduceMotion) return;

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    const elements = document.querySelectorAll(REVEAL_SELECTOR);
    elements.forEach((el) => {
      if (!el.classList.contains('visible')) {
        el.classList.add('reveal');
        revealObserver.observe(el);
      }
    });

    return () => {
      revealObserver.disconnect();
    };
  }, [pathname]);

  return null;
}
