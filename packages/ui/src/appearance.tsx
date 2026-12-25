'use client';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  useRef,
} from 'react';
import type { ReactNode } from 'react';
import { installOptics } from './optics';
import { MotionConfig } from 'motion/react';
import { Provider as TooltipProvider } from '@radix-ui/react-tooltip';
import { initialAppearance, type Appearance } from './tokens';

type Preferences = { appearance: Appearance; adjust: (changes: Partial<Appearance>) => void };
const Context = createContext<Preferences | null>(null);

export function useAppearance() {
  const value = useContext(Context);
  if (!value) throw new Error('Wrap this component in GlassProvider.');
  return value;
}

function read(key: string, defaults: Appearance): Appearance {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (
      value &&
      ['tide', 'graphite', 'orchid', 'amber'].includes(value.backdrop) &&
      typeof value.neutralUI === 'boolean' &&
      typeof value.neutralBackdrop === 'boolean'
    ) {
      const material =
        value.material === 'glass' || value.material === 'solid' ? value.material : 'auto';
      return {
        backdrop: value.backdrop,
        neutralUI: value.neutralUI,
        neutralBackdrop: value.neutralBackdrop,
        material,
      };
    }
  } catch {
    /* Storage may be disabled in a private browser. */
  }
  return defaults;
}

type Props = { children: ReactNode; storageKey?: string; defaults?: Appearance };
export function GlassProvider({
  children,
  storageKey = 'glass.appearance.v1',
  defaults = initialAppearance,
}: Props) {
  const defs = useRef<SVGDefsElement>(null);
  useEffect(() => {
    if (defs.current && typeof ResizeObserver !== 'undefined' && typeof CSS !== 'undefined')
      return installOptics(defs.current, '.ui-glass-control:not([data-tone=primary])', true);
    return undefined;
  }, []);
  const [chosen, setChosen] = useState<Appearance | null>(null);
  const appearance = chosen ?? defaults;
  useEffect(() => {
    function refresh() {
      setChosen(read(storageKey, defaults));
    }
    refresh();
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, [storageKey, defaults]);
  useLayoutEffect(() => {
    // Leave the server page's early selection in place until local storage is read.
    if (!chosen) return;
    const root = document.documentElement;
    root.dataset.uiNeutral = String(chosen.neutralUI);
    root.dataset.uiMaterial = chosen.material;
    root.dataset.uiBackdrop = chosen.backdrop;
    root.dataset.uiBackdropNeutral = String(chosen.neutralBackdrop);
    return () => {
      delete root.dataset.uiNeutral;
      delete root.dataset.uiMaterial;
      delete root.dataset.uiBackdrop;
      delete root.dataset.uiBackdropNeutral;
    };
  }, [chosen]);
  const adjust = useCallback(
    (changes: Partial<Appearance>) => {
      const value = { ...appearance, ...changes };
      setChosen(value);
      try {
        localStorage.setItem(storageKey, JSON.stringify(value));
      } catch {
        /* Keep the in-memory choice. */
      }
    },
    [appearance, storageKey],
  );
  return (
    <Context.Provider value={{ appearance, adjust }}>
      <MotionConfig reducedMotion="user">
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          style={{ position: 'fixed', pointerEvents: 'none' }}
        >
          <defs ref={defs} />
        </svg>
        <TooltipProvider delayDuration={420} skipDelayDuration={100}>
          {children}
        </TooltipProvider>
      </MotionConfig>
    </Context.Provider>
  );
}
