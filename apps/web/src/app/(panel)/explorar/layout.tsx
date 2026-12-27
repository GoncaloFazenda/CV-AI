import type { ReactNode } from 'react';
import { AppearanceScript } from '@cv-ai/ui/appearance-script';
import { publicAppearanceKey } from '../../../shared/appearance-key';
import { Panel } from '../../../features/panel/panel';

export default function DemoLayout({ children }: { children: ReactNode }) {
  // Resolve the public palette before streaming the first panel surface.
  return (
    <>
      <AppearanceScript storageKey={publicAppearanceKey} />
      <Panel base="/explorar">{children}</Panel>
    </>
  );
}
