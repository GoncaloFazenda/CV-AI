'use client';
import { useLayoutEffect, useState, type ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { visitWorkspace } from '../behaviour/workspace';
import { usePanel } from '../controller';
import type { FeedSelector } from './selectors';
import type { Feed, FeedUpdate } from './types';

export function Stream<T extends Feed['page']>({
  page,
  select,
  children,
}: {
  page: T;
  select: FeedSelector[T];
  children: (entries: Extract<Feed, { page: T }>, emptyLabel: string) => ReactNode;
}) {
  const connect = usePanel();
  const [view, setView] = useState<FeedUpdate<T>>();
  useLayoutEffect(() => {
    let entering = true;
    const release = visitWorkspace(connect(), page, {
      select,
      publish(update) {
        // Input handlers measure or focus the new row before returning (e.g.
        // selecting a search result). Initial entry is already a layout effect.
        if (entering) setView(update);
        else flushSync(() => setView(update));
      },
    });
    entering = false;
    return release;
  }, [connect, page, select]);
  useLayoutEffect(() => {
    view?.committed();
  }, [view]);
  return view ? createPortal(children(view.entries, view.emptyLabel), view.root) : null;
}
