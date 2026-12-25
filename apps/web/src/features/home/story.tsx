'use client';

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { prepareFlight } from './flight-path';
import { handover, portion } from './timing';
import { reframe, type Span } from './geometry';
import { Guides, measureFrameControls, type Guide } from './use-guided-scene';

type Stop = Span & {
  element: HTMLElement;
  frame: HTMLElement;
  fits: boolean;
};

function stops(root: HTMLElement): Stop[] {
  return Array.from(root.querySelectorAll<HTMLElement>('[data-home-scene]'), (element) => ({
    element,
    frame: element.firstElementChild as HTMLElement,
    top: 0,
    height: 0,
    run: 0,
    fits: false,
  }));
}

function reset(element: HTMLElement) {
  element.removeAttribute('data-joining');
  element.removeAttribute('data-leaving');
  element.removeAttribute('data-dim');
  element.removeAttribute('data-moving');
  for (const name of ['arrival', 'departure', 'drift', 'remain', 'reveal']) {
    element.style.removeProperty('--' + name);
  }
}

// Each adjoining pair shares a single screen while the user moves from one
// anchor to the next. Neither wheel, touch nor keyboard scrolling is captured.
function direct(root: HTMLElement, guides: Map<HTMLElement, Guide>) {
  const port = root.closest<HTMLElement>('.site-scroll')!;
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)');
  const scenes = stops(root);
  const plane = prepareFlight(root);
  let frame = 0;
  let flightCue = 0.43;
  let width = 0,
    height = 0,
    lastY = 0;
  let previous: Stop | undefined;
  let following: Stop | undefined;

  function separate() {
    if (previous) reset(previous.element);
    if (following) reset(following.element);
    previous = following = undefined;
  }
  function project() {
    frame = 0;
    // A resize can clamp scrollTop before ResizeObserver fires.
    if (width !== port.clientWidth || height !== port.clientHeight) {
      measure();
      return;
    }
    const y = (lastY = port.scrollTop);
    const index = scenes.findIndex((scene) => y < scene.top - 1);
    // The compositor can move the page before the next animation frame.
    // Pin the departing frame ahead of time, including on an instant jump.
    for (const [i, scene] of scenes.entries()) {
      guides.get(scene.element)?.paint(scene.run ? portion(0, scene.run, y - scene.top) : null);
      const prior = scenes[i - 1];
      const next = scenes[i + 1];
      const before = prior?.fits && y <= prior.top + prior.run + 1;
      const after = next?.fits && y >= next.top - 1;
      scene.element.toggleAttribute('data-away', !!(scene.fits && (before || after)));
    }
    const a = scenes[index - 1];
    const b = scenes[index];
    const flying = a === scenes[0] && a?.fits && b?.fits;
    plane.paint(flying ? y / b.top : 0);
    if (!a?.fits || !b?.fits || y <= a.top + a.run + 1) {
      separate();
      return;
    }
    const cut = handover(y, a.top + a.run, b.top);
    if (a !== previous || b !== following) {
      separate();
      previous = a;
      following = b;
      a.element.toggleAttribute('data-leaving', true);
      b.element.toggleAttribute('data-joining', true);
    }
    a.element.style.setProperty('--drift', cut.at.toFixed(5));
    b.element.style.setProperty('--drift', (cut.at - 1).toFixed(5));
    a.element.style.setProperty('--departure', cut.leaving.toFixed(5));
    a.element.style.setProperty('--remain', cut.remain.toFixed(5));
    b.element.style.setProperty('--arrival', cut.joining.toFixed(5));
    b.element.style.setProperty('--reveal', cut.reveal.toFixed(5));
    // Cards and tech chips only accept a pointer once they are visible
    // and at a usable size. The fixed controls have their own timing.
    a.element.toggleAttribute('data-moving', cut.leaving > 0.205);
    b.element.toggleAttribute('data-moving', cut.joining < 0.775);
    const cue = flying ? flightCue : 0.43;
    a.element.toggleAttribute('data-dim', cut.at >= cue);
    b.element.toggleAttribute('data-dim', cut.at < cue);
  }

  function bounds(): Span[] {
    const origin = port.scrollTop - port.getBoundingClientRect().top;
    return scenes.map(({ element, frame }) => {
      const area = element.getBoundingClientRect();
      const height = frame.getBoundingClientRect().height;
      return { top: origin + area.top, height, run: Math.max(0, area.height - height) };
    });
  }

  function measure() {
    const wasResized = width > 0 && (width !== port.clientWidth || height !== port.clientHeight);
    const y = wasResized ? lastY : port.scrollTop;
    const old = width ? scenes : bounds();
    width = port.clientWidth;
    height = port.clientHeight;

    const fits = scenes.map(
      (item) => motion.matches && item.frame.getBoundingClientRect().height <= height + 1,
    );
    scenes.forEach(({ element }, i) => {
      element.toggleAttribute('data-guided', !!fits[i] && guides.has(element));
    });
    const updated = bounds();
    root.querySelectorAll<HTMLElement>('[data-frame-controls]').forEach(measureFrameControls);
    const destination = reframe(
      old,
      updated,
      y,
      (i) => guides.get(scenes[i]!.element)?.resume() ?? 0,
    );
    if (Math.abs(destination - port.scrollTop) > 0.55)
      port.scrollTo({ top: destination, behavior: 'instant' });
    scenes.forEach((scene, i) => {
      Object.assign(scene, updated[i], { fits: fits[i] });
      // Reserve both overlaps now. Changing a track's box as it enters
      // the viewport causes layout shifts, even with a stationary stage.
      const prior = updated[i - 1];
      scene.element.style.setProperty(
        '--before',
        (scene.fits && fits[i - 1] ? prior!.height : 0) + 'px',
      );
      scene.element.style.setProperty(
        '--after',
        (scene.fits && fits[i + 1] ? scene.height : 0) + 'px',
      );
    });

    // A very small keyboard viewport can put the active input below
    // the fold. Only move it if the field belongs to this chapter.
    const input = document.activeElement;
    if (wasResized && input instanceof HTMLInputElement && root.contains(input)) {
      const area = input.getBoundingClientRect();
      if (area.top < 0 || area.bottom > height) {
        const chapter = input.closest<HTMLElement>('[data-home-scene]')!.getBoundingClientRect();
        if (chapter.top <= 1 && chapter.bottom > height / 2)
          input.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    }
    flightCue = width > 760 ? 0.43 : height < 760 ? 0.178 : 0.245;
    plane.measure();
    if (frame) cancelAnimationFrame(frame);
    separate();
    project();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(project);
  }
  function followFocus(event: FocusEvent) {
    // Tab can reach a control before its scene is fully composed. Bring that
    // scene to its own anchor so the focus ring always has a visible home.
    if (!(event.target instanceof HTMLElement) || !event.target.matches(':focus-visible')) return;
    const node = event.target.closest('[data-home-scene]');
    const current = scenes.find((scene) => scene.element === node);
    if (!current) return;
    if (!current.fits) {
      event.target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      return;
    }
    const y = port.scrollTop;
    if (y < current.top - 1 || y > current.top + current.run + 1) {
      port.scrollTo({
        top: y < current.top ? current.top : current.top + current.run,
        behavior: 'instant',
      });
      schedule();
    }
  }
  const resize = new ResizeObserver(measure);
  resize.observe(port);
  for (const item of scenes) {
    resize.observe(item.element);
    resize.observe(item.frame);
  }
  motion.addEventListener('change', measure);
  port.addEventListener('scroll', schedule, { passive: true });
  root.addEventListener('focusin', followFocus);
  measure();
  root.setAttribute('data-story', 'ready');
  return () => {
    root.setAttribute('data-story', '');
    cancelAnimationFrame(frame);
    plane.paint(0);
    for (const { element } of scenes) {
      element.style.removeProperty('--after');
      element.style.removeProperty('--before');
      element.removeAttribute('data-away');
    }
    resize.disconnect();
    motion.removeEventListener('change', measure);
    port.removeEventListener('scroll', schedule);
    root.removeEventListener('focusin', followFocus);
    separate();
  };
}

export function Story({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [guides] = useState(() => new Map<HTMLElement, Guide>());
  useLayoutEffect(() => direct(root.current!, guides), [guides]);
  return (
    <Guides.Provider value={guides}>
      <div ref={root} data-story="">
        {children}
      </div>
    </Guides.Provider>
  );
}
