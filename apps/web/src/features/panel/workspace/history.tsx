'use client';
import { Fragment } from 'react';
import { dayHeading } from '../dates';
import { groupEvents } from './group-events';
import { Empty, Glyph } from './common';
import { selectHistory } from './selectors';
import { Stream } from './stream';
import type { Entry } from './types';

const time = new Intl.DateTimeFormat('pt-PT', {
  timeZone: 'Europe/Lisbon',
  hour: '2-digit',
  minute: '2-digit',
});
const glyphs = {
  prepare: 'pen',
  edit: 'pen',
  review: 'read',
  approve: 'approve',
  invalidate: 'wait',
  erase: 'close',
};
const hints = {
  all: ['log', 'Aqui podes consultar os rascunhos, as alterações e as revisões por data.'],
  work: ['pen', 'O início de cada rascunho e as alterações que guardares ficam registados aqui.'],
  check: ['approve', 'Aqui podes consultar as revisões e aprovações locais.'],
} as const;

function EventButton({ row, compact = false }: { row: Entry; compact?: boolean }) {
  const { i, n, active, at, version, kind, company, title, description } = row;
  return (
    <button
      data-feed={i + '-' + n}
      data-job={i}
      data-entry={n}
      aria-current={active}
      aria-haspopup="dialog"
    >
      <time dateTime={new Date(at).toISOString()}>{time.format(at)}</time>
      <span className="node">
        <Glyph name={glyphs[kind] ?? 'log'} />
      </span>
      <span className="eventLabel">
        <strong>{description}</strong>
        {!compact && (
          <span>
            <span className="logCompany">{company}</span>
            <span className="logDot"> · </span>
            <span className="logRole">{title}</span>
          </span>
        )}
      </span>
      <span className="eventVersion">v{version}</span>
      <Glyph name="right" />
    </button>
  );
}

function Timeline({ rows }: { rows: Entry[] }) {
  const groups = groupEvents(rows);
  return groups.map(({ day, entry, earlier }, index) => (
    <Fragment key={entry.i + '-' + entry.n}>
      {day !== groups[index - 1]?.day && <h2 className="dateRule">{dayHeading(day)}</h2>}
      <article className="logItem" data-kind={entry.kind}>
        <EventButton row={entry} />
        {!!earlier.length && (
          <details>
            <summary>
              <Glyph name="down" />
              {earlier.length === 1
                ? '1 alteração anterior'
                : earlier.length + ' alterações anteriores'}
            </summary>
            {earlier.map((row) => (
              <EventButton key={row.n} row={row} compact />
            ))}
          </details>
        )}
      </article>
    </Fragment>
  ));
}

export function HistoryPage() {
  return (
    <Stream page="log" select={selectHistory}>
      {({ rows, filter }, empty) => {
        const [glyph, hint] = hints[filter];
        return rows.length ? (
          <Timeline rows={rows} />
        ) : (
          <Empty label={empty} glyph={glyph} hint={hint} />
        );
      }}
    </Stream>
  );
}
