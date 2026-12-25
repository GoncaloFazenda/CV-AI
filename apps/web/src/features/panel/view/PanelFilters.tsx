'use client';
import { useSelectedLayoutSegment } from 'next/navigation';
import type { ReactNode } from 'react';
import { panelSection, workspacePages } from '../routes';

// The path controls which filters exist on screen. Only their options and
// counts depend on this browser's session and the user's current selection.
export function SearchSlot({ children }: { children: ReactNode }) {
  const section = panelSection(useSelectedLayoutSegment());
  return (
    <div className="queryBox" role="search" hidden={section !== 'inbox' && section !== 'find'}>
      {children}
    </div>
  );
}

export function PanelHeading() {
  const section = panelSection(useSelectedLayoutSegment());
  const inbox = section === 'inbox';
  const searchable = inbox || section === 'find';
  const title = section === 'settings' ? 'Definições' : workspacePages[section].title;
  return (
    <div className="headline">
      <h1 id="pageTitle" tabIndex={-1}>
        {title}
      </h1>
      <nav className="filters" hidden={section === 'settings'} aria-label={'Filtrar · ' + title}>
        <div id="filters" className="group glass" hidden={!inbox} role="group" aria-label="Vagas" />
        <div
          id="workTools"
          className="facets group glass"
          role="group"
          aria-label="Fase da candidatura"
          hidden={section !== 'tasks'}
        />
        <div
          id="findFilter"
          className="facets group glass"
          role="group"
          aria-label="Triagem"
          hidden={section !== 'find'}
        />
        <div
          id="logFilter"
          className="facets group glass"
          role="group"
          aria-label="Histórico"
          hidden={section !== 'log'}
        />
        <div className="picker originPicker" hidden={!searchable}>
          <button
            className="glass pill"
            id="origin"
            aria-label="Filtrar por origem"
            aria-expanded="false"
            aria-haspopup="menu"
            aria-controls="originMenu"
          >
            <span id="originGlyph" />
            <span id="originLabel">Origem</span>
            <svg className="icon" aria-hidden="true" focusable="false">
              <use href="#i-down" />
            </svg>
          </button>
          <div
            className="glass pop"
            role="menu"
            id="originMenu"
            aria-label="Origem da vaga"
            hidden
          />
        </div>
        <div className="picker scopePicker" hidden={!searchable}>
          <button
            className="glass pill"
            id="scope"
            aria-haspopup="menu"
            aria-expanded="false"
            aria-controls="scopeMenu"
          >
            <span id="scopeLabel">Regime</span>
            <svg className="icon" aria-hidden="true" focusable="false">
              <use href="#i-down" />
            </svg>
          </button>
          <div className="glass pop" role="menu" id="scopeMenu" hidden />
        </div>
        <button
          type="button"
          className="glass pill"
          id="salaryOnly"
          hidden={!searchable}
          aria-pressed="false"
          aria-label="Só com salário"
          data-tip="Só com salário"
        >
          <svg className="icon" aria-hidden="true" viewBox="0 0 24 24">
            <rect x="2" y="5" width="20" height="14" rx="3" />
            <circle cx="12" cy="12" r="3.1" />
            <path d="M5.5 12h.2m12.6 0h.2" />
          </svg>
          <span>Salário</span>
        </button>
        <div className="picker sortPicker" hidden={!inbox}>
          <button
            type="button"
            className="glass round"
            id="sortOffers"
            aria-controls="sortMenu"
            aria-haspopup="menu"
            aria-expanded="false"
            aria-label="Ordenar por data"
          >
            <svg className="icon" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M4 5h11M4 11h7M4 17h4M17 8v12m-4-4 4 4 4-4" />
            </svg>
            <span id="sortLabel">Mais recentes</span>
          </button>
          <div className="glass pop" role="menu" id="sortMenu" aria-label="Ordenar vagas" hidden>
            <button
              type="button"
              role="menuitemradio"
              data-sort="date"
              aria-checked="true"
              tabIndex={-1}
            >
              <span>Mais recentes</span>
            </button>
            <button
              type="button"
              role="menuitemradio"
              data-sort="fit"
              aria-checked="false"
              tabIndex={-1}
            >
              <span>Maior encaixe</span>
            </button>
          </div>
        </div>
      </nav>
    </div>
  );
}
