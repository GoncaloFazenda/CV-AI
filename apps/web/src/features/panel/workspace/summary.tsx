import { Glyph, Monogram } from './common';
import type { JobSummary } from './types';

export function Emblem({ job, selectable = false }: { job: JobSummary; selectable?: boolean }) {
  const { company, i, score } = job;
  const id = selectable ? 'score-' + i : undefined;
  return (
    <span className="emblem">
      <Monogram company={company} i={i} />
      {score === undefined ? (
        <span className="sr" id={id}>
          Sem estimativa
        </span>
      ) : (
        <span className="miniFit" id={id}>
          <span className="sr">Encaixe estimado </span>
          <strong data-tone={score < 60 ? 'low' : score < 75 ? 'mid' : 'high'}>{score}%</strong>
        </span>
      )}
      {selectable && (
        <span className="chosen" aria-hidden="true">
          <Glyph name="check" />
        </span>
      )}
    </span>
  );
}

export function Conditions({ facts, id }: { facts: JobSummary['facts']; id?: string }) {
  const { place, mode, pay } = facts;
  return (
    <span className="loc" id={id}>
      {/* The flag is drawn from the closed list of SVG symbols and names in catalog. */}
      <span className="placeTag" dangerouslySetInnerHTML={{ __html: place }} />
      <span className="eligibility">{mode}</span>
      {pay && (
        <span className="cardPay">
          <small>
            {pay.name}
            {pay.note ? ' · ' + pay.note : ''}
          </small>
          <strong>{pay.amount}</strong>
        </span>
      )}
    </span>
  );
}
