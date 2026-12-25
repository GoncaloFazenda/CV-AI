'use client';
import { useEffect, useRef } from 'react';
import styles from './home.module.css';

// The page still owns scrolling. Only the handle sits above the edge-to-edge artwork.
export function PageScrollbar() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rail = ref.current!;
    const page = rail.parentElement!;
    const thumb = rail.firstElementChild as HTMLElement;
    let frame = 0;
    let range = 0;
    let travel = 0;
    let offset = 0;

    function paint() {
      frame = 0;
      if (!travel || !range) return;
      const progress = Math.max(0, Math.min(1, page.scrollTop / range));
      thumb.style.transform = 'translateY(' + progress * travel + 'px)';
      rail.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
    }
    function measure() {
      const height = rail.clientHeight;
      range = Math.max(0, page.scrollHeight - page.clientHeight);
      const size = Math.min(height, Math.max(40, (height * page.clientHeight) / page.scrollHeight));
      travel = height - size;
      rail.toggleAttribute('data-empty', !range);
      thumb.style.height = size + 'px';
      paint();
    }
    function schedule() {
      if (travel && !frame) frame = requestAnimationFrame(paint);
    }
    function move(top: number) {
      page.scrollTo({ top, behavior: 'instant' });
    }
    function press(event: PointerEvent) {
      if (event.button !== 0 || !event.isPrimary || !travel) return;
      event.preventDefault();
      const bounds = thumb.getBoundingClientRect();
      if (event.clientY < bounds.top || event.clientY > bounds.bottom) {
        const direction = event.clientY < bounds.top ? -1 : 1;
        move(page.scrollTop + page.clientHeight * 0.9 * direction);
        return;
      }
      offset = event.clientY - bounds.top + rail.getBoundingClientRect().top;
      rail.setPointerCapture(event.pointerId);
    }
    function drag(event: PointerEvent) {
      if (travel && rail.hasPointerCapture(event.pointerId)) {
        move(((event.clientY - offset) / travel) * range);
      }
    }
    function key(event: KeyboardEvent) {
      const step = page.clientHeight * 0.9;
      const positions: Record<string, number> = {
        ArrowDown: page.scrollTop + 40,
        ArrowUp: page.scrollTop - 40,
        PageDown: page.scrollTop + step,
        PageUp: page.scrollTop - step,
        Home: 0,
        End: range,
      };
      const target = positions[event.key];
      if (target === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      move(target);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    observer.observe(page);
    observer.observe(page.querySelector('main')!);
    observer.observe(page.querySelector('footer')!);
    page.addEventListener('scroll', schedule, { passive: true });
    rail.addEventListener('pointerdown', press);
    rail.addEventListener('pointermove', drag);
    rail.addEventListener('keydown', key);
    measure();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      page.removeEventListener('scroll', schedule);
      rail.removeEventListener('pointerdown', press);
      rail.removeEventListener('pointermove', drag);
      rail.removeEventListener('keydown', key);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-empty=""
      className={styles.rail}
      role="scrollbar"
      tabIndex={0}
      aria-label="Posição na página"
      aria-orientation="vertical"
      aria-controls="inicio"
      aria-valuenow={0}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span />
    </div>
  );
}
