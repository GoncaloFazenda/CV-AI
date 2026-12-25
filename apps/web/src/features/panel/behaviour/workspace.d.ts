import type { FeedSelector } from '../workspace/selectors';
import type { PanelFrame } from './mount';
import type { Feed, FeedUpdate } from '../workspace/types';
export function visitWorkspace<T extends Feed['page']>(
  frame: PanelFrame,
  page: T,
  view: { select: FeedSelector[T]; publish: (view: FeedUpdate<T>) => void },
): () => void;
