import type { ReactNode } from 'react';
import { PanelProvider } from './controller';
import { Appearance } from './view/Appearance';
import { Backdrop } from './view/Backdrop';
import { Confirmations } from './view/Confirmations';
import { Feedback } from './view/Feedback';
import { JobSheet } from './view/JobSheet';
import { Rail } from './view/Rail';
import { Resume } from './view/Resume';
import { Symbols } from './view/Symbols';
import { PanelFrame } from './view/PanelFrame';
import { Toolbar } from './view/Toolbar';
import { Welcome } from './view/Welcome';

type PanelProps = { children: ReactNode } & (
  { base: '/explorar'; owner?: never } | { base: '/vagas'; owner: string }
);

export function Panel({ base, owner, children }: PanelProps) {
  return (
    <PanelProvider base={base} owner={owner}>
      <Backdrop shared={base === '/explorar'} />
      <Symbols />
      <Appearance />
      <PanelFrame
        toolbar={<Toolbar />}
        workspace={
          <>
            <Rail />
            <Welcome />
            <JobSheet />
          </>
        }
      >
        {children}
      </PanelFrame>
      <Feedback />
      <Confirmations />
      <Resume />
    </PanelProvider>
  );
}
