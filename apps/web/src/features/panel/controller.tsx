'use client';

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { mountFrame, type PanelFrame } from './behaviour/mount';
import { createPanelStorage } from './storage';
import { panelPath, type PanelBase, type PanelPage } from './routes';

const Scope = createContext<PanelBase>('/explorar');
const Identity = createContext<string | undefined>(undefined);

export const usePanelBase = () => useContext(Scope);

export function CheckPanelOwner({ owner, children }: { owner: string; children: ReactNode }) {
  const active = useContext(Identity);
  useLayoutEffect(() => {
    if (active !== owner) location.reload();
  }, [owner, active]);
  return active === owner ? children : null;
}

type Connect = () => PanelFrame;
const Connection = createContext<Connect | null>(null);

// The server layout owns the persistent controls and their lifetime. The leaf
// route supplies the only active page. Route changes never create another
// global listener set or reinitialise the PDF reader and appearance.
export function PanelProvider({
  base,
  owner,
  children,
}: {
  base: PanelBase;
  owner?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const instance = useRef<PanelFrame | null>(null);
  const connect = useCallback(() => {
    if (!instance.current) {
      const navigate = (page: PanelPage) => router.push(panelPath(base, page), { scroll: false });
      instance.current = mountFrame(createPanelStorage(owner), base, navigate);
    }
    return instance.current;
  }, [base, owner, router]);

  useLayoutEffect(() => {
    const root = document.getElementById('app');
    // Strict Mode replays effects on the same document. Only a detached
    // layout should release the controller and its observers.
    return () =>
      queueMicrotask(() => {
        if (!root?.isConnected) {
          instance.current?.dispose();
          instance.current = null;
        }
      });
  }, []);

  return (
    <Scope.Provider value={base}>
      <Identity.Provider value={owner}>
        <Connection.Provider value={connect}>{children}</Connection.Provider>
      </Identity.Provider>
    </Scope.Provider>
  );
}

export function usePanel() {
  const connect = useContext(Connection);
  if (!connect) throw new Error('Uma página do painel precisa do respetivo layout.');
  return connect;
}
