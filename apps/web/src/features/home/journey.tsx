'use client';
import { useState, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { ButtonLink } from '@cv-ai/ui';
import { searchLink, type DemoSearch } from '../panel/demo-search';
import type { Highlight } from './catalog';
import { Horizon } from './horizon';
import { Story } from './story';
import { Compass } from './compass';
import { useReturnPoint } from './journey-history';
import { Tour } from './tour';
import { anySearch, findMatches } from './preferences';
import sky from './art/amanhecer.webp';
import styles from './home.module.css';

const example: DemoSearch = { ...anySearch, terms: ['React', 'TypeScript'] };

export function Journey({
  offers,
  children,
  simulator,
  after,
}: {
  offers: Highlight[];
  children: ReactNode;
  simulator: ReactNode;
  after: ReactNode;
}) {
  // The filters live only as long as this visit. A user must explicitly
  // open the demo to apply them. The simulator never shares its salary.
  const initial = useReturnPoint();
  const [selection, choose] = useState<DemoSearch>();
  const chosen = selection ?? initial?.query ?? null;
  const query = chosen ?? example;
  const matches = findMatches(offers, query);
  const personalized = chosen && matches.length > 0;
  const summary = chosen
    ? [
        ...chosen.terms,
        chosen.mode === 'remote' ? 'Remoto' : chosen.mode === 'hybrid' ? 'Híbrido' : null,
        chosen.salary ? 'Com salário' : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : '';
  const jobs = matches.length ? matches : offers;
  const count = matches.length === 1 ? '1 vaga' : matches.length + ' vagas';
  return (
    <>
      <Story key={initial ? 'return' : 'start'}>
        {children}
        <Compass offers={offers} count={matches.length} query={query} change={choose} />
        <Tour
          initial={initial}
          chosen={chosen}
          jobs={jobs.slice(0, 3)}
          terms={matches.length ? query.terms : []}
          count={matches.length}
          fallback={!matches.length}
        />
        {simulator}
      </Story>
      {after}
      <section className={styles.closing} aria-labelledby="start">
        <Image unoptimized loading="lazy" src={sky} alt="" />
        <Horizon />
        <h2 id="start">
          Que vaga vais <em>guardar</em> primeiro?
        </h2>
        {personalized && summary && <p className={styles.summary}>{summary}</p>}
        <ButtonLink
          href={personalized ? searchLink(query) : '/explorar'}
          tone="primary"
          className={styles.cta}
        >
          {personalized ? 'Ver ' + count : 'Explorar vagas'} <ArrowRight size={19} aria-hidden />
        </ButtonLink>
        {chosen && (
          <a className={styles.editSearch} href="#pesquisa">
            Ajustar pesquisa
          </a>
        )}
      </section>
    </>
  );
}
