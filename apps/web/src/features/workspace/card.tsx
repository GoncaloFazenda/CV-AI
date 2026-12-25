'use client';
import { Bookmark, Mail, MailOpen, MapPin } from 'lucide-react';
import { Hint, IconButton, Tag } from '@cv-ai/ui';
import { modeLabels, overlap } from '@cv-ai/core';
import type { Job, Profile } from '@cv-ai/contracts';
import { CompanyMark } from '../../shared/company-mark';
import styles from './workspace.module.css';
import { payParts } from './pay';

type Props = {
  job: Job;
  profile: Profile;
  selected: boolean;
  busy: boolean;
  onSelect: () => void;
  onBookmark: () => void;
  onRead: () => void;
};
export function JobCard({ job, profile, selected, busy, onSelect, onBookmark, onRead }: Props) {
  const { percent } = overlap(job, profile);
  const more = job.technologies.slice(2);
  const pay = job.salary ? payParts(job.salary) : null;
  return (
    <article
      className={'ui-surface ' + styles.card}
      data-selected={selected}
      data-read={!!job.readAt}
      aria-label={job.title + ' · ' + job.company}
    >
      <div className={styles.cardHead}>
        <CompanyMark company={job.company} />
        <div>
          <h3>
            <button
              type="button"
              className={styles.viewCard}
              onClick={onSelect}
              aria-label={'Ver ' + job.title + ' em ' + job.company}
            >
              {job.title}
            </button>
          </h3>
          <p>{job.company}</p>
        </div>
        <IconButton
          tone="quiet"
          className={styles.bookmark}
          aria-pressed={!!job.savedAt}
          label={job.savedAt ? 'Retirar de Guardadas' : 'Guardar vaga'}
          onClick={onBookmark}
          disabled={busy}
        >
          <Bookmark aria-hidden fill={job.savedAt ? 'currentColor' : 'none'} size={19} />
        </IconButton>
      </div>
      <p className={styles.location}>
        <MapPin size={14} aria-hidden />
        {[job.location, modeLabels[job.workMode]].filter(Boolean).join(' · ')}
      </p>
      {pay && (
        <p className={styles.salaryCard}>
          {pay.amount} {pay.suffix && <small>{pay.suffix}</small>}
        </p>
      )}
      {!!job.technologies.length && (
        <div className={styles.tags}>
          {job.technologies.slice(0, 2).map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
          {!!more.length && (
            <Hint label={more.join(' · ')}>
              <span
                className={styles.more}
                tabIndex={0}
                aria-label={'Outras tecnologias, ' + more.join(', ')}
              >
                +{more.length}
              </span>
            </Hint>
          )}
        </div>
      )}
      <div className={styles.cardFoot}>
        <button
          type="button"
          disabled={busy}
          onClick={onRead}
          aria-label={job.readAt ? 'Lida. Marcar como por ler' : 'Por ler. Marcar como lida'}
        >
          {job.readAt ? <MailOpen size={14} /> : <Mail size={14} />}
          {job.readAt ? 'Lida' : 'Por ler'}
        </button>
        {percent !== null && (
          <span>
            <b>{percent}%</b> em comum
          </span>
        )}
      </div>
    </article>
  );
}
