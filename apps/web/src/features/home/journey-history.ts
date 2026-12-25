import { useLayoutEffect, useState, useSyncExternalStore, type RefObject } from 'react';
import { readDemoSearch, searchFragment, type DemoSearch } from '../panel/demo-search';
import type { Stage } from './use-walkthrough';

export type ReturnPoint = {
  step: Stage;
  job: string;
  query: DemoSearch | null;
  anchor: 'page' | 'stage' | 'after';
  offset: number;
};

// Keep this information on this history entry alone. Back/Forward can rebuild
// a document across root layouts. Fresh visits and refreshes start normally.
function readPoint(): ReturnPoint | null {
  const navigation = performance.getEntriesByType('navigation')[0] as
    PerformanceNavigationTiming | undefined;
  if (navigation?.type !== 'back_forward') return null;
  const point = history.state?.cvAiJourney;
  if (
    !point ||
    !['compare', 'decide', 'track'].includes(point.step) ||
    !['page', 'stage', 'after'].includes(point.anchor) ||
    typeof point.job !== 'string' ||
    !Number.isFinite(point.offset)
  )
    return null;
  const query = typeof point.filters === 'string' ? readDemoSearch(point.filters) : null;
  return { job: point.job, step: point.step, anchor: point.anchor, offset: point.offset, query };
}

// Read the arrival entry once. Following an anchor on this document must
// not reapply the previous search. The server always renders the default.
const subscribeOnce = () => () => {};
export function useReturnPoint() {
  const [snapshot] = useState(() => {
    const saved = typeof window === 'undefined' ? null : readPoint();
    return () => saved;
  });
  return useSyncExternalStore(subscribeOnce, snapshot, () => null);
}

export function useJourneyHistory(
  section: RefObject<HTMLElement | null>,
  initial: ReturnPoint | null,
  query: DemoSearch | null,
  step: Stage,
  job?: string,
) {
  // Runs after the walkthrough measures its sticky travel. Use the actual
  // chapter as an anchor if guidance has changed since the user left.
  useLayoutEffect(() => {
    const route = section.current;
    if (!initial || !route) return;
    const port = route.closest<HTMLElement>('.site-scroll')!;
    let cancelled = false;
    // The parent measures all chapters in the same layout pass. Restore
    // against their final dimensions, before the next browser paint.
    queueMicrotask(() => {
      if (cancelled) return;
      const { anchor, offset } = initial;
      const top =
        route.getBoundingClientRect().top - port.getBoundingClientRect().top + port.scrollTop;
      const travel = Math.max(0, route.offsetHeight - route.firstElementChild!.clientHeight);
      const destination =
        anchor === 'stage'
          ? top + travel * offset
          : anchor === 'after'
            ? top + route.offsetHeight + offset
            : offset;
      port.scrollTo({ top: destination, behavior: 'instant' });
    });
    return () => {
      cancelled = true;
    };
  }, [initial, section]);

  useLayoutEffect(() => {
    const route = section.current;
    if (!route || !job) return;
    const port = route.closest<HTMLElement>('.site-scroll')!;
    const remember = () => {
      const travel = route.offsetHeight - route.firstElementChild!.clientHeight;
      const progress = port.getBoundingClientRect().top - route.getBoundingClientRect().top;
      const anchored = travel > 0 && progress >= -1 && progress <= travel + 1;
      const anchor = anchored ? 'stage' : progress > 0 ? 'after' : 'page';
      const offset = anchored
        ? progress / travel
        : progress > 0
          ? progress - route.offsetHeight
          : port.scrollTop;
      // Never retain an income entered in the simulator.
      const filters = query ? searchFragment(query) : null;
      const cvAiJourney = { step, job, filters, anchor, offset };
      history.replaceState({ ...history.state, cvAiJourney }, '');
    };
    window.addEventListener('pagehide', remember);
    return () => window.removeEventListener('pagehide', remember);
  }, [section, step, job, query]);
}
