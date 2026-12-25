'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { PaperPlane } from './paper-plane';
import plane from './art/aviao.webp';
import styles from './flight.module.css';

// A single coordinate system keeps both contrails attached to the wings as the scene resizes.
const track = 'M-70 653 C 220 650 313 522 511 358';
const wake = 'M-120 718 C 235 729 378 511 607 390';

export function Flight() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scene = ref.current!;
    const stage = scene.parentElement!;
    const motion = matchMedia('(prefers-reduced-motion: no-preference) and (pointer: fine)');
    let frame = 0;
    function center() {
      cancelAnimationFrame(frame);
      scene.style.removeProperty('--dx');
      scene.style.removeProperty('--dy');
    }
    function steer(e: PointerEvent) {
      if (!motion.matches || e.pointerType !== 'mouse') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = stage.getBoundingClientRect();
        scene.style.setProperty('--dx', String((e.clientX - bounds.left) / bounds.width - 0.5));
        scene.style.setProperty('--dy', String((e.clientY - bounds.top) / bounds.height - 0.5));
      });
    }
    stage.addEventListener('pointermove', steer);
    stage.addEventListener('pointerleave', center);
    motion.addEventListener('change', center);
    return () => {
      center();
      stage.removeEventListener('pointermove', steer);
      stage.removeEventListener('pointerleave', center);
      motion.removeEventListener('change', center);
    };
  }, []);
  return (
    <div className={styles.flight} data-plane="" ref={ref} aria-hidden="true">
      <div className={styles.bank}>
        <svg viewBox="0 0 950 690" className={styles.trails} fill="none">
          <defs>
            <linearGradient id="tailwind" x1="0%" y1="100%" x2="95%" y2="10%">
              <stop stopColor="#c9dbff" stopOpacity="0" />
              <stop offset=".42" stopColor="#e4edff" stopOpacity=".33" />
              <stop offset=".92" stopColor="#fcfdff" stopOpacity=".95" />
              <stop offset="1" stopColor="#e5f6ff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[track, wake].map((d) => (
            <g key={d} stroke="url(#tailwind)">
              <path className={styles.bloom} d={d} pathLength="1" strokeWidth="14" />
              <path className={styles.streak} d={d} pathLength="1" strokeWidth="1.6" />
            </g>
          ))}
        </svg>
        <svg viewBox="0 0 950 690" className={styles.ribbon} fill="none">
          <defs>
            <linearGradient id="slipstream" x1="30%" y1="100%" x2="70%" y2="0%">
              <stop stopColor="#92bbff" stopOpacity=".1" />
              <stop offset=".62" stopColor="#a8d7ff" stopOpacity=".75" />
              <stop offset="1" stopColor="#fff7df" />
            </linearGradient>
          </defs>
          {[0, 1].map((side) => (
            <path
              key={side}
              data-wake=""
              stroke="url(#slipstream)"
              strokeWidth={side === 0 ? 1.35 : 0.85}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        <div className={styles.craft} data-paper="">
          <div className={styles.model}>
            <Image unoptimized loading="eager" src={plane} alt="" draggable={false} />
            <PaperPlane />
          </div>
        </div>
      </div>
    </div>
  );
}
