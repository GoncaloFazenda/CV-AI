'use client';
import { useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { visitJobs, type ListView } from '../behaviour/cards';
import { usePanel } from '../controller';
import { Emblem, Conditions } from './summary';
import { Glyph } from './common';
import type { Vacancy } from './types';

function Technologies({ job }: { job: Vacancy }) {
  const { tags, company, i } = job;
  const shown = 2;
  const more = tags.slice(shown);
  return (
    <div className="techRow">
      <span className="techStack" id={'stack-' + i}>
        {tags.slice(0, shown).map((tag) => (
          <span key={tag} className="chip">
            {tag}
          </span>
        ))}
      </span>
      {!!more.length && (
        <>
          <button
            className="moreTech"
            data-preview={shown}
            data-more={i}
            aria-label={'+' + more.length + ' tecnologias de ' + company}
            aria-expanded="false"
            aria-controls="techPop"
            aria-describedby={'extra-' + i}
          >
            <span className="glass">+{more.length}</span>
          </button>
          <span hidden id={'extra-' + i}>
            {more.join(', ')}
          </span>
        </>
      )}
    </div>
  );
}

function VacancyCard({ job }: { job: Vacancy }) {
  const { id, i, title, company, publisher, facts, signal } = job;
  const describedBy = ['seen-' + i, 'place-' + i, 'stack-' + i, 'foot-' + i];
  if (signal) describedBy.push('signal-' + i);
  return (
    <article className="item" data-id={id} data-i={i}>
      <div className="cardFace" aria-hidden="true" />
      <div className="cardBody">
        <button
          className="pick"
          data-open={i}
          aria-controls="detail"
          aria-describedby={describedBy.join(' ')}
        >
          <span className="brandLine">
            <Emblem job={job} selectable />
            <span>
              <span className="role" id={'job-' + i}>
                <span>{title}</span>
              </span>
              <span className="byline company" id={'company-' + i}>
                {company}
                <span className="publisher"> · {publisher}</span>
              </span>
            </span>
          </span>
        </button>
        <Conditions facts={facts} id={'place-' + i} />
        {signal && (
          <span className="signal" id={'signal-' + i}>
            {signal}
          </span>
        )}
        <Technologies job={job} />
        <span className="itemFoot">
          <span className="readState" />
          <span id={'foot-' + i} />
        </span>
      </div>
      <button className="star" data-fav={i} aria-pressed="false">
        <Glyph name="bookmark" />
      </button>
    </article>
  );
}

export function JobsPage() {
  const connect = usePanel();
  const [list, setList] = useState<ListView>();
  useLayoutEffect(() => visitJobs(connect(), setList), [connect]);
  useLayoutEffect(() => list?.committed(), [list]);
  return list
    ? createPortal(
        list.jobs.map((job) => <VacancyCard key={job.id} job={job} />),
        list.root,
      )
    : null;
}
