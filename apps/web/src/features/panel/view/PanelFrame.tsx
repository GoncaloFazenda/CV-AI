'use client';

import { useSelectedLayoutSegment } from 'next/navigation';
import type { ReactNode } from 'react';
import { panelSection } from '../routes';

// Let the route own the first paint, even before local data is available.
// The static toolbar and workspace remain server-rendered slots.
export function PanelFrame({
  toolbar,
  workspace,
  children,
}: {
  toolbar: ReactNode;
  workspace: ReactNode;
  children: ReactNode;
}) {
  const section = panelSection(useSelectedLayoutSegment());
  const preferences = section === 'settings';
  return (
    <main className={preferences ? 'app showSources' : 'app'} id="app" data-section={section}>
      {toolbar}
      {children}
      <div className="workspace" hidden={preferences}>
        {workspace}
      </div>
      <div role="status" className="openingPanel">
        <span aria-hidden="true" />A abrir {preferences ? 'as definições' : 'o painel'}…
      </div>
      <noscript>Ativa o JavaScript para consultar as vagas.</noscript>
    </main>
  );
}
