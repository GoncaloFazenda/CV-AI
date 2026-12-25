'use client';

import { Empty, Glyph, Monogram } from './common';
import { selectApplications } from './selectors';
import { Stream } from './stream';
import type { Application } from './types';

const lanes = [
  {
    label: 'Rascunhos',
    icon: 'pen',
    empty: 'Sem rascunhos',
    hint: 'Para começar, abre uma vaga em Guardadas e escolhe «Preparar candidatura».',
  },
  {
    label: 'Pendentes',
    icon: 'wait',
    empty: 'Sem aprovações pendentes de envio',
    hint: 'Depois de aprovares uma versão, fica aqui até ao envio.',
  },
  {
    label: 'Concluídas',
    icon: 'check',
    empty: 'Sem envios confirmados',
    hint: 'A aprovação é local. Podes rever a versão aprovada em Pendentes.',
  },
] as const;

function Unit({ row }: { row: Application }) {
  const { i, title, company, draft, manual, active, version, when } = row;
  const stage = draft ? (manual ? 'Preparação manual' : 'Em preparação') : 'Aprovada · não enviada';
  return (
    <article className="workUnit">
      <button
        className="unitOpen"
        data-feed={i + '-job'}
        data-job={i}
        aria-haspopup="dialog"
        aria-current={active}
      >
        <span className="feedTop">
          <Monogram company={company} i={i} />
          <span>
            <strong>{title}</strong>
            {company}
          </span>
        </span>
        <span className="feedBody">{stage}</span>
        <span className="feedTail">
          Versão {version} · {when}
        </span>
        <span className="unitLink">
          {draft ? 'Continuar rascunho' : 'Ver aprovação'}
          <Glyph name="right" />
        </span>
      </button>
      <button
        className="unitErase"
        data-job={i}
        data-erase=""
        aria-label={'Apagar rascunho de ' + company}
      >
        Apagar
      </button>
    </article>
  );
}

function Board({ rows }: { rows: Application[] }) {
  const sorted = [...rows].sort((a, b) => b.at - a.at);
  // A local approval is still pending. No row implies a successful submission.
  const groups = [sorted.filter((r) => r.draft), sorted.filter((r) => !r.draft), []] as const;
  return lanes.map(({ label, icon, empty, hint }, index) => {
    const entries = groups[index] ?? [];
    return (
      <section key={label} className="workGroup" data-lane={index} aria-label={label}>
        <h2>
          <span>
            <Glyph name={icon} />
            {label}
          </span>
          <span className="laneCount">{entries.length}</span>
        </h2>
        <div className="workList scroller" role="region" aria-label={label}>
          {entries.length ? (
            entries.map((row) => <Unit key={row.i} row={row} />)
          ) : (
            <Empty lane label={empty} glyph={icon} hint={hint} />
          )}
        </div>
      </section>
    );
  });
}

export function ApplicationsPage() {
  return (
    <Stream page="tasks" select={selectApplications}>
      {({ rows }) => <Board rows={rows} />}
    </Stream>
  );
}
