import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

const staticView = '(prefers-reduced-motion: reduce), (forced-colors: active)';
function subscribeToMotion(notify: () => void) {
  const media = matchMedia(staticView);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
}

type Timeline<Step extends number> = {
  positions: readonly number[];
  sample: (position: number) => { step: Step; values: Record<string, number> };
};

export type Guide = {
  resume: () => number;
  paint: (at: number | null) => void;
};

// A button can disappear if the browser centres it by moving the story
// to the previous step. Include the rest of the sticky stage in its
// scroll margin. Offsets ignore the rotation of the card during entry.
// Recalculate only at mount, when controls change or the stage resizes.
export function measureFrameControls(group: HTMLElement | null) {
  const stage = group?.closest<HTMLElement>('[data-home-stage]');
  if (!group || !stage) return;
  const height = stage.clientHeight;
  const anchors = Array.from(group.querySelectorAll('button'), (target) => {
    let top = target.offsetTop;
    for (
      let parent = target.offsetParent;
      parent instanceof HTMLElement && parent !== stage;
      parent = parent.offsetParent
    ) {
      top += parent.offsetTop + parent.clientTop;
    }
    const bottom = height - top - target.offsetHeight;
    return { target, margin: Math.max(0, top) + 'px ' + Math.max(0, bottom) + 'px' };
  });
  for (const { target, margin } of anchors) target.style.setProperty('--frame-margin', margin);
}

export const frameControls = { 'data-frame-controls': '', ref: measureFrameControls } as const;

// Owned by a single Story. All guides share its one scroll listener and
// one layout measurement. React only renders when a chapter changes.
export const Guides = createContext<Map<HTMLElement, Guide> | null>(null);

export function useGuidedScene<Step extends number>(timeline: Timeline<Step>, first: Step) {
  const guides = useContext(Guides);
  const section = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const [{ step, viaControl }, setChoice] = useState({ step: first, viaControl: false });
  const selected = useRef(first);
  const seek = useRef<(index: Step) => void>(null);
  const reduce = useSyncExternalStore(
    subscribeToMotion,
    () => matchMedia(staticView).matches,
    () => true,
  );

  useLayoutEffect(() => {
    if (!guides) return;
    const route = section.current!;
    const frame = scene.current!;
    const port = route.closest<HTMLElement>('.site-scroll')!;
    const keys = Object.keys(timeline.sample(0).values);
    let previous: number | null = null;
    let manual = false;

    function paint(at: number | null) {
      if (at === previous) return;
      previous = at;
      if (!manual || at === null) route.removeAttribute('data-seeking');
      manual = false;
      if (at === null) {
        for (const key of keys) route.style.removeProperty('--' + key);
        return;
      }
      const current = timeline.sample(at);
      for (const [name, value] of Object.entries(current.values)) {
        route.style.setProperty('--' + name, value.toFixed(5));
      }
      if (selected.current !== current.step) {
        selected.current = current.step;
        setChoice({ step: current.step, viaControl: false });
      }
    }

    guides.set(route, {
      paint,
      resume: () => (selected.current === 0 ? 0 : timeline.positions[selected.current]!),
    });
    seek.current = (index) => {
      if (!route.hasAttribute('data-guided')) return;
      const bounds = route.getBoundingClientRect();
      const distance = bounds.height - frame.getBoundingClientRect().height;
      const shift =
        bounds.top - port.getBoundingClientRect().top + timeline.positions[index]! * distance;
      if (Math.abs(shift) < 0.5) return;
      route.toggleAttribute('data-seeking', true);
      manual = true;
      port.scrollBy({ top: shift, behavior: 'instant' });
    };
    return () => {
      guides.delete(route);
      seek.current = null;
      paint(null);
    };
  }, [guides, timeline]);

  function go(index: Step) {
    selected.current = index;
    setChoice({ step: index, viaControl: true });
    seek.current?.(index);
  }

  return { section, scene, step, viaControl, go, reduce };
}
