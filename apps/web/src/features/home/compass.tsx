'use client';

import { useId, type CSSProperties } from 'react';
import { ArrowDown, ArrowUpRight, Check, Plus, RotateCcw } from 'lucide-react';
import { Button, ButtonLink, Segmented, Toggle } from '@cv-ai/ui';
import { searchLink, technologies, type DemoSearch } from '../panel/demo-search';
import { alternative, anySearch, toggleTerm, type SearchFacet } from './preferences';
import { Scene } from './scene';
import styles from './compass.module.css';

const modes = [
  { label: 'Todos', value: 'all' },
  { label: 'Remoto', value: 'remote' },
  { label: 'Híbrido', value: 'hybrid' },
] as const;

// Positions follow the same ellipse as the outer orbit, clockwise from the top.
// Keeping them in % also makes the controls legible at narrow widths.
const points = [
  [50, 9],
  [83, 29],
  [83, 71],
  [50, 91],
  [17, 71],
  [17, 29],
] as const;

function Connections({ terms }: Pick<DemoSearch, 'terms'>) {
  return (
    <svg viewBox="0 0 640 588" fill="none" aria-hidden className={styles.routes}>
      {points.map(([x, y], i) => {
        const name = technologies[i]!;
        return (
          <g key={name} data-lit={terms.includes(name)}>
            <path
              d={`M${x * 6.4} ${y * 5.88} Q${320 + (x - 50) * 3.2 + (y - 50) * 1.6} ${294 + (y - 50) * 2.94 - (x - 50) * 1.6} 320 294`}
              pathLength="1"
            />
            <circle cx={x * 6.4} cy={y * 5.88} r="5" />
          </g>
        );
      })}
    </svg>
  );
}

function Orbit({
  total,
  query,
  count,
  onChange,
}: {
  total: number;
  query: DemoSearch;
  count: number;
  onChange: (q: DemoSearch) => void;
}) {
  const rim = useId();
  return (
    <div data-orbit="" className={styles.orbit} role="group" aria-label="Tecnologias">
      <div className={styles.scenery} aria-hidden />
      <div className={styles.traces} aria-hidden />
      <Connections terms={query.terms} />
      <div className={styles.dial} aria-hidden>
        <svg viewBox="0 0 200 200" className={styles.scale} fill="none" focusable="false">
          <defs>
            <linearGradient id={rim} x1="100%" y1="0%" x2="0%" y2="100%">
              <stop stopColor="#a6cfff" stopOpacity="0" />
              <stop offset=".46" stopColor="#a6cfff" stopOpacity=".22" />
              <stop offset="1" stopColor="#e1f4ff" />
            </linearGradient>
          </defs>
          {/* Two reflections turn with the dial, independently of the result count. */}
          <g className={styles.glints} stroke={'url(#' + rim + ')'}>
            {[0, 183].map((angle) => (
              <path
                key={angle}
                d="M197.6 153.7 A111.4 111.4 0 0 1 141 203.6"
                transform={'rotate(' + angle + ' 100 100)'}
                vectorEffect="non-scaling-stroke"
                strokeWidth="1.45"
              />
            ))}
          </g>
          {/* One mark per searchable offer. The outer sweep follows this filter. */}
          <circle
            cx="100"
            cy="100"
            r="92"
            pathLength={total || 1}
            strokeDasharray=".12 .88"
            strokeWidth="5"
          />
          <circle
            cx="100"
            cy="100"
            r="97"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - count / (total || 1)}
            strokeWidth="1.5"
          />
        </svg>
        <div className={styles.sphere}>
          <div className={styles.readout} key={count}>
            <strong>{count}</strong>
            <span>{count === 1 ? 'vaga' : 'vagas'}</span>
          </div>
        </div>
      </div>
      {technologies.map((term, i) => {
        const [left, top] = points[i]!;
        const selected = query.terms.includes(term);
        return (
          <div
            key={term}
            className={styles.point}
            style={
              {
                left: left + '%',
                top: top + '%',
                '--x-travel': 50 - left,
                '--y-travel': 50 - top,
                '--order': i,
              } as CSSProperties
            }
          >
            <Button
              className={styles.term}
              aria-pressed={selected}
              onClick={() => onChange(toggleTerm(query, term))}
            >
              <span className={styles.mark} aria-hidden>
                <Plus size={16} />
                <Check size={16} />
              </span>
              {term}
            </Button>
          </div>
        );
      })}
    </div>
  );
}

export function Compass({
  offers,
  query,
  change,
  count,
}: {
  offers: SearchFacet[];
  query: DemoSearch;
  change: (next: DemoSearch) => void;
  count: number;
}) {
  const fallback = count ? null : alternative(offers, query);
  const clear = query.terms.length === 0 && query.mode === 'all' && !query.salary;
  const label = count === 1 ? '1 vaga' : count + ' vagas';

  return (
    <Scene name="pesquisa" title="finder-title">
      <div className={styles.section}>
        <div className={styles.inner}>
          <div data-narration="" className={styles.copy}>
            <h2 id="finder-title">
              Que vagas há <br />
              para <em>ti?</em>
            </h2>
            <p className={styles.compactHint}>Filtra as {offers.length} vagas por tecnologia.</p>
            <p className={styles.fullHint}>
              Escolhe as tecnologias e o regime de trabalho para filtrar as {offers.length} vagas já
              analisadas.
            </p>
          </div>
          <Orbit total={offers.length} query={query} count={count} onChange={change} />
          <div data-narration="" className={styles.filters}>
            <Segmented
              label="Regime de trabalho"
              options={modes}
              value={query.mode}
              onChange={(mode) => change({ ...query, mode })}
            />
            <Toggle
              label="Só vagas com salário"
              checked={query.salary}
              onChange={(salary) => change({ ...query, salary })}
            />
            <div className={styles.actions}>
              {fallback ? (
                <Button className={styles.go} tone="primary" onClick={() => change(fallback.query)}>
                  {fallback.label}
                </Button>
              ) : (
                <ButtonLink className={styles.go} href={searchLink(query)} tone="primary">
                  Ver {label} <ArrowUpRight size={18} aria-hidden />
                </ButtonLink>
              )}
              <Button
                tone="quiet"
                className={styles.clear}
                disabled={clear}
                onClick={() => change(anySearch)}
              >
                <RotateCcw size={15} aria-hidden /> Limpar
              </Button>
            </div>
            <p role="status" aria-atomic="true" className={styles.feedback}>
              {fallback ? (
                'Nenhuma vaga com esta combinação. Experimenta alargar a pesquisa.'
              ) : (
                <>
                  <span className="ui-sr-only">
                    {label} em {offers.length} vagas do painel.{' '}
                  </span>
                  <a href="#percurso">
                    {count === 1 ? 'Ver a vaga aqui' : 'Comparar aqui'}{' '}
                    <ArrowDown size={15} aria-hidden />
                  </a>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </Scene>
  );
}
