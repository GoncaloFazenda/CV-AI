import type { ReactNode } from 'react';
import { Panel } from '../../../features/panel/panel';
import { requirePanelOwner } from '../../../server/auth/panel';

export default async function PersonalLayout({ children }: { children: ReactNode }) {
  const owner = await requirePanelOwner();
  return (
    <Panel base="/vagas" key={owner} owner={owner}>
      {children}
    </Panel>
  );
}
