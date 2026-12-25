'use client';
import { useLayoutEffect, useCallback, useState } from 'react';
import { usePanel, usePanelBase } from '../controller';
import type { PanelFrame } from '../behaviour/mount';
import type { PreferencePage } from '../routes';

export type PreferenceSetup = (frame: PanelFrame) => void | (() => void);

export function usePreference(tab: PreferencePage, setup: PreferenceSetup) {
  const connect = usePanel();
  const base = usePanelBase();
  useLayoutEffect(() => {
    const frame = connect();
    const dispose = setup(frame);
    frame.openSettings(tab);
    return dispose;
  }, [connect, tab, setup]);
  return base;
}

/** Read browser-specific data only after this route has mounted. */
export function usePreferenceData<T>(tab: PreferencePage, load: (frame: PanelFrame) => T) {
  const [snapshot, receive] = useState<T>();
  const setup = useCallback(
    (frame: PanelFrame) => {
      receive(load(frame));
    },
    [load],
  );
  usePreference(tab, setup);
  return snapshot;
}
