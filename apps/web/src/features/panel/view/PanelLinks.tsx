'use client';
import Link from 'next/link';
import { useSelectedLayoutSegment } from 'next/navigation';
import { useState } from 'react';
import { usePanelBase } from '../controller';
import { panelPath, panelSection, workspacePages, type WorkspacePage } from '../routes';

export function PageMenu() {
  const section = panelSection(useSelectedLayoutSegment());
  const base = usePanelBase();
  return (
    <div className="glass pop" id="routes" role="menu" aria-label="Navegação" hidden>
      {(['tasks', 'inbox', 'find'] as const).map((page) => (
        <Link
          key={page}
          href={panelPath(base, page)}
          prefetch={false}
          scroll={false}
          className="routeControl"
          role="menuitemradio"
          aria-checked={page === section}
          tabIndex={-1}
          data-page={page}
        >
          <svg className="icon" aria-hidden="true" focusable="false">
            <use href={'#i-' + (page === 'find' ? 'triage' : page)} />
          </svg>
          {workspacePages[page].title}
          {page === 'tasks' && <span className="n" />}
          <span className="tick">
            <svg className="icon" aria-hidden="true" focusable="false">
              <use href="#i-check" />
            </svg>
          </span>
        </Link>
      ))}
    </div>
  );
}

type ReturnTargets = {
  workspace: WorkspacePage;
  list: Exclude<WorkspacePage, 'log'>;
};

export function PanelLinks() {
  const base = usePanelBase();
  const section = panelSection(useSelectedLayoutSegment());
  // Settings can open from history, which in turn can open from any list.
  // Keep the two return targets distinct, including on Back and Forward.
  const [last, remember] = useState<ReturnTargets>({ workspace: 'inbox', list: 'inbox' });
  if (section !== 'settings' && section !== last.workspace) {
    remember({ workspace: section, list: section === 'log' ? last.list : section });
  }
  const inHistory = section === 'log';
  const label = inHistory
    ? 'Voltar a ' + workspacePages[last.list].title
    : workspacePages.log.title;
  return (
    <>
      <Link
        className="glass round routeControl"
        id="activityButton"
        href={panelPath(base, inHistory ? last.list : 'log')}
        prefetch={false}
        scroll={false}
        data-return={inHistory}
        data-tip={label}
        aria-label={label}
      >
        <svg className="icon" aria-hidden="true" focusable="false">
          <use href="#i-log" />
        </svg>
      </Link>
      <button
        id="appearanceButton"
        type="button"
        className="glass round"
        aria-haspopup="dialog"
        aria-controls="appearance"
        aria-expanded="false"
        data-tip="Aparência"
        aria-label="Aparência"
        popoverTarget="appearance"
      >
        <svg className="icon" aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" stroke="none" />
        </svg>
      </button>
      <Link
        className="glass round routeControl"
        id="settingsButton"
        href={panelPath(base, 'sourcesList')}
        prefetch={false}
        scroll={false}
        data-tip="Definições"
        aria-label="Definições"
      >
        <svg className="icon" aria-hidden="true" focusable="false">
          <use href="#i-gear" />
        </svg>
      </Link>
      <Link
        className="glass round routeControl"
        id="leaveSources"
        href={panelPath(base, last.workspace)}
        prefetch={false}
        scroll={false}
        data-tip="Voltar"
        aria-label="Voltar"
      >
        <svg className="icon" aria-hidden="true" focusable="false">
          <use href="#i-back" />
        </svg>
      </Link>
    </>
  );
}
