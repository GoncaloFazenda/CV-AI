'use client';

import reviewSummary from '../data/reviewSummary.json';
import { Emblem, Conditions } from './summary';
import { Glyph } from './common';
import { selectTriage } from './selectors';
import { Stream } from './stream';
import type { TriageRow } from './types';

const summaries: Readonly<Record<string, string>> = reviewSummary;

function ReadState({ row }: { row: TriageRow }) {
  const label = (
    <span className="readLabel" id={'triage-seen-' + row.i}>
      {row.read ? (
        <>
          <Glyph name="read" />
          Lida
        </>
      ) : (
        <>
          <span className="dot" />
          Por ler
        </>
      )}
    </span>
  );
  return (
    <span className="readState" data-read={row.read}>
      {row.read ? (
        <button
          type="button"
          className="markUnread"
          data-unread={row.i}
          data-tip="Marcar como não lida"
          aria-label={['Lida', 'Marcar como não lida', row.title, row.company].join(' · ')}
        >
          {label}
        </button>
      ) : (
        label
      )}
    </span>
  );
}

function TriageCard({ row }: { row: TriageRow }) {
  const { i, title, company } = row;
  return (
    <article data-id={row.id} className={'feedRow triage checkLater' + (row.read ? ' lida' : '')}>
      <button
        data-feed={i + '-job'}
        data-job={i}
        aria-current={row.active}
        aria-describedby={'triage-seen-' + i}
      >
        <span className="feedTop">
          <Emblem job={row} />
          <span>
            <strong>{title}</strong>
            {company}
          </span>
        </span>
        <Conditions facts={row.facts} />
        <span className="feedBody">{summaries[row.id] || row.summary}</span>
        <span className="feedTail">
          {row.publisher}
          {row.aggregate ? ' · Fonte secundária' : ''}
        </span>
      </button>
      <div className="triageFoot">
        <ReadState row={row} />
        <span>{row.reason}</span>
      </div>
    </article>
  );
}

export function TriagePage() {
  return (
    <Stream page="find" select={selectTriage}>
      {({ rows }, empty) =>
        rows.length ? (
          rows.map((row) => <TriageCard row={row} key={row.id} />)
        ) : (
          <p className="feedEmpty">{empty}</p>
        )
      }
    </Stream>
  );
}
