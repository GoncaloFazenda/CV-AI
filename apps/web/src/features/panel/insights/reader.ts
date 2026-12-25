// The list, history and settings need no budget tables. Fetch this chunk
// only after an explicit intention to read a vacancy. A slow response may
// populate the latest choice, never the advert that started the request.
import type * as Report from './report';
type Module = typeof Report;
type Selection = { id: string; fit?: string; advice?: string };
export type ReportState =
  | { status: 'idle' }
  | { status: 'loading' | 'unavailable'; offer: Selection }
  | { status: 'ready'; offer: Selection; revision: number; view: Module };

export function createReader(load: () => Promise<Module> = () => import('./report')) {
  let revision = 0;
  let cached: Module | undefined;
  let pending = false;
  let current: ReportState = { status: 'idle' };
  const subscribers = new Set<(state: ReportState) => void>();
  function publish(next: ReportState) {
    current = next;
    for (const receive of subscribers) receive(next);
  }

  function warm() {
    if (cached || pending) return;
    pending = true;
    void load().then(
      (view) => {
        pending = false;
        cached = view;
        if (current.status === 'loading')
          publish({ status: 'ready', offer: current.offer, revision, view });
      },
      () => {
        pending = false;
        if (current.status === 'loading') publish({ status: 'unavailable', offer: current.offer });
      },
    );
  }
  function show({ id, fit, advice }: Selection, preserve = false) {
    if (preserve && current.status !== 'idle' && current.offer.id === id) return;
    const offer = { id, fit, advice };
    revision++;
    if (cached) publish({ status: 'ready', offer, revision, view: cached });
    else {
      publish({ status: 'loading', offer });
      warm();
    }
  }

  return {
    warm,
    show,
    subscribe(receive: (state: ReportState) => void) {
      subscribers.add(receive);
      receive(current);
      return () => {
        subscribers.delete(receive);
      };
    },
  };
}
export type ReportReader = ReturnType<typeof createReader>;
