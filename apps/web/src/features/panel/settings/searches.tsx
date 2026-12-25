'use client';
import { Fragment, useRef, useState } from 'react';
import { Glyph } from '../workspace/common';
import type { PanelFrame } from '../behaviour/mount';
import { dayHeading, localHour } from '../dates';
import { accessTypes, results, searchPhases } from '../research-codes';
import { visits, type Search, type Visit } from './ledger';
import { usePreferenceData } from './use-preference';
import { VisitLink } from './visit-link';

const perPage = 100;

function AccessMark({ code }: { code: Search['access'] }) {
  const [label, icon] = accessTypes[code];
  return (
    <span className="accessMark" data-code={code}>
      <Glyph name={icon} />
      <span>{label}</span>
    </span>
  );
}

function VisitDate({ day }: { day: string }) {
  const label = dayHeading(day);
  return (
    <h3 className="dateGroup">
      {label}
      {['Hoje', 'Ontem'].includes(label) && (
        <>
          {' '}
          <span>{day.split('-').reverse().join('/')}</span>
        </>
      )}
    </h3>
  );
}

function SearchRow({ row }: { row: Visit }) {
  const notes = [row.note, ...row.changes].filter(Boolean);
  const hour = localHour(row.at);
  const body = (
    <>
      <span className="historyStatus" title={accessTypes[row.access][0]}>
        <AccessMark code={row.access} />
      </span>
      {hour ? (
        <time dateTime={row.at} title={hour}>
          {hour.slice(0, 5)}
        </time>
      ) : (
        <time dateTime={row.day} aria-label="Hora não registada" title="Hora não registada">
          —
        </time>
      )}
      <span className="historyText">
        <strong>{row.title}</strong>
        <span>
          <span className="logDomain">{new URL(row.url).hostname.replace(/^www\./, '')} · </span>
          {searchPhases[row.phase]}
        </span>
      </span>
      {row.result && <span className="outcome">{results[row.result]}</span>}
    </>
  );
  return (
    <article className="searchRow">
      {notes.length ? (
        <details>
          <summary>
            {body}
            <Glyph name="down" />
          </summary>
          <p>
            {notes.map((line, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {line}
              </Fragment>
            ))}
          </p>
        </details>
      ) : (
        <div className="historyPlain">{body}</div>
      )}
      <VisitLink url={row.url} name={row.title} />
    </article>
  );
}

function historyFor(frame: PanelFrame) {
  return {
    rows: visits(frame),
    page: frame.searchPage ?? 0,
    remember(page: number) {
      frame.searchPage = page;
    },
  };
}

export function SearchHistoryPage() {
  const view = usePreferenceData('searchList', historyFor);
  const [requested, choose] = useState<number>();
  const pane = useRef<HTMLDivElement>(null);
  const count = view?.rows.length ?? 0;
  const pages = Math.max(1, Math.ceil(count / perPage));
  const page = Math.min(requested ?? view?.page ?? 0, pages - 1);
  const rows = view?.rows.slice(page * perPage, (page + 1) * perPage) ?? [];

  function move(next: number) {
    if (!view || next < 0 || next >= pages) return;
    view.remember(next);
    choose(next);
    if (pane.current) {
      pane.current.scrollTop = 0;
      pane.current.focus({ preventScroll: true });
    }
  }

  return (
    <div
      ref={pane}
      className="scroller preferencePane"
      id="searchList"
      tabIndex={0}
      role="region"
      aria-label="Histórico de pesquisa"
    >
      <div className="searchHead">
        <h2>Histórico de pesquisa</h2>
        <p id="searchCount">{view && count + ' consultas · Hora de Lisboa'}</p>
      </div>
      <div id="legend" aria-label="Legenda de acesso">
        {(Object.keys(accessTypes) as Search['access'][]).map((code) => (
          <AccessMark key={code} code={code} />
        ))}
      </div>
      <div id="searchRows">
        {view && !rows.length && <p>Ainda não há consultas.</p>}
        {rows.map((row, i) => (
          <Fragment key={row.day + row.url}>
            {rows[i - 1]?.day !== row.day && <VisitDate day={row.day} />}
            <SearchRow row={row} />
          </Fragment>
        ))}
      </div>
      <nav id="pageNav" aria-label="Páginas de consultas" hidden={pages === 1}>
        <button
          className="glass pill"
          id="pageBack"
          disabled={!page}
          onClick={() => move(page - 1)}
        >
          <Glyph name="back" /> Anterior
        </button>
        <span id="pageLine" role="status" aria-atomic="true">
          {page + 1} de {pages}
        </span>
        <button
          className="glass pill"
          id="pageNext"
          disabled={page === pages - 1}
          onClick={() => move(page + 1)}
        >
          Seguinte <Glyph name="right" />
        </button>
      </nav>
    </div>
  );
}
