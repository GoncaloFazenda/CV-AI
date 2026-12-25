/** Resources attached outside the shared panel must not survive its layout. */
export function createLifetime() {
  const events = new AbortController();
  const cleanup = new Set<() => void>();
  function listen(
    target: EventTarget | null,
    type: string,
    handler: EventListener,
    options?: boolean | AddEventListenerOptions,
  ) {
    const settings = typeof options === 'boolean' ? { capture: options } : options;
    target?.addEventListener(type, handler, { ...settings, signal: events.signal });
  }
  function retain<T extends { disconnect(): void }>(observer: T) {
    cleanup.add(() => observer.disconnect());
    return observer;
  }
  return {
    listen,
    add: (dispose: () => void) => cleanup.add(dispose),
    resize: (callback: ResizeObserverCallback) => retain(new ResizeObserver(callback)),
    intersection: (callback: IntersectionObserverCallback, options?: IntersectionObserverInit) =>
      retain(new IntersectionObserver(callback, options)),
    mutation: (callback: MutationCallback) => retain(new MutationObserver(callback)),
    dispose() {
      events.abort();
      for (const release of cleanup) release();
      cleanup.clear();
    },
  };
}
