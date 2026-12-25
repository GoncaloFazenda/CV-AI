'use client';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  MessageCircle,
  Minimize2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Button, Flyout, Hint, IconButton, Meter, Tag, transitions } from '@cv-ai/ui';
import { modeLabels, overlap } from '@cv-ai/core';
import type { Job, Profile } from '@cv-ai/contracts';
import { CompanyMark } from '../../shared/company-mark';
import { RequestNotice } from '../../shared/request-notice';
import styles from './detail.module.css';
import { payParts } from './pay';

export type Direction = 'save' | 'pass' | 'browse';
type Props = {
  job: Job;
  profile: Profile;
  mobile: boolean;
  expanded: boolean;
  busy: boolean;
  direction: Direction;
  onClose: () => void;
  onExpand: () => void;
  onRate: (n: number | null) => void;
  onSave: () => void;
  onPass: () => void;
  previous?: () => void;
  next?: () => void;
  error: Error | null;
  onRetry: () => void;
};

const choices = ['Não encaixa', 'Pouco', 'Talvez', 'Encaixa', 'Muito'];
function Rating({ job, onRate, busy }: Pick<Props, 'job' | 'onRate' | 'busy'>) {
  const [open, setOpen] = useState(false);
  return (
    <Flyout
      open={open}
      onOpenChange={setOpen}
      label="Avaliar encaixe"
      side="top"
      align="start"
      className={styles.feedback}
      trigger={
        <Button tone="quiet" className={styles.rate} aria-label="Avaliar encaixe">
          <MessageCircle size={17} aria-hidden />
          <span>{job.rating ? job.rating + '/5' : 'Avaliar'}</span>
        </Button>
      }
    >
      <h3>Esta vaga encaixa contigo?</h3>
      <p>Opcional · Só tu vês esta avaliação.</p>
      <div>
        {choices.map((choice, i) => (
          <button
            type="button"
            aria-pressed={job.rating === i + 1}
            disabled={busy}
            key={choice}
            onClick={() => {
              onRate(job.rating === i + 1 ? null : i + 1);
              setOpen(false);
            }}
          >
            <span>{i + 1}</span>
            {choice}
          </button>
        ))}
      </div>
    </Flyout>
  );
}

function Summary({ job, profile }: { job: Job; profile: Profile }) {
  const { percent, total, hits } = overlap(job, profile);
  const pay = job.salary ? payParts(job.salary) : null;
  const added = new Intl.DateTimeFormat('pt-PT', { dateStyle: 'medium' }).format(
    new Date(job.createdAt),
  );
  return (
    <>
      <div className={styles.title}>
        {job.url && (
          <Hint label="Abrir anúncio noutro separador">
            <a
              href={job.url}
              rel="noreferrer noopener"
              target="_blank"
              aria-label="Abrir anúncio noutro separador"
            >
              <ArrowUpRight size={20} />
            </a>
          </Hint>
        )}
        <h2>{job.title}</h2>
      </div>
      <dl className={styles.facts}>
        {job.location && (
          <div>
            <dt>Localização</dt>
            <dd>{job.location}</dd>
          </div>
        )}
        <div>
          <dt>Regime</dt>
          <dd>{modeLabels[job.workMode]}</dd>
        </div>
        {pay && (
          <div className={styles.salary}>
            <dt>{pay.caption}</dt>
            <dd>{pay.amount}</dd>
          </div>
        )}
      </dl>
      {total > 0 && (
        <div className={styles.tags}>
          {job.technologies.map((tech) => (
            <Tag key={tech} matched={hits.includes(tech)}>
              {hits.includes(tech) && <Check size={14} aria-hidden />}
              {tech}
            </Tag>
          ))}
        </div>
      )}
      {job.description && (
        <section className={styles.description}>
          <h3>Sobre a vaga</h3>
          <p>{job.description}</p>
        </section>
      )}
      {percent !== null && (
        <section className={styles.overlap}>
          <div>
            <h3>Tecnologias em comum</h3>
            <b>{percent}%</b>
          </div>
          <Meter label="Tecnologias em comum" value={percent} />
          <p>
            {hits.length} de {total}{' '}
            {total === 1 ? 'tecnologia da vaga consta' : 'tecnologias da vaga constam'} do teu
            perfil. A avaliação que deres é independente.
          </p>
        </section>
      )}
      <p className={styles.added}>Adicionada a {added}</p>
    </>
  );
}

function JobBody(props: Props) {
  const { job, profile, mobile, expanded, busy, onClose, onExpand, previous, next } = props;
  const [compact, setCompact] = useState(false);
  return (
    <div className={styles.panel} data-compact={compact}>
      <header className={styles.heading}>
        <CompanyMark company={job.company} />
        <div className={styles.identity}>
          <strong>{compact ? job.title : job.company}</strong>
          <span>
            {compact
              ? mobile && job.salary
                ? job.salary
                : [job.company, job.salary || modeLabels[job.workMode]].join(' · ')
              : job.savedAt
                ? 'Guardada'
                : job.readAt
                  ? 'Lida'
                  : 'Por ler'}
          </span>
        </div>
        <div className={styles.nav}>
          <IconButton
            tone="quiet"
            label="Vaga anterior"
            disabled={!previous || busy}
            onClick={previous}
          >
            <ChevronLeft size={18} />
          </IconButton>
          <IconButton tone="quiet" label="Vaga seguinte" disabled={!next || busy} onClick={next}>
            <ChevronRight size={18} />
          </IconButton>
          {!mobile && (
            <IconButton label={expanded ? 'Reduzir vaga' : 'Ampliar vaga'} onClick={onExpand}>
              {expanded ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            </IconButton>
          )}
          {(mobile || expanded) && (
            <IconButton label="Fechar detalhes (Esc)" onClick={onClose}>
              <X size={19} />
            </IconButton>
          )}
        </div>
      </header>
      <div
        className={styles.scroll}
        role="region"
        aria-label="Conteúdo da vaga"
        tabIndex={0}
        onScroll={(event) => {
          const y = event.currentTarget.scrollTop;
          if (y > 54 && !compact) setCompact(true);
          else if (y < 28 && compact) setCompact(false);
        }}
      >
        <div className={styles.body}>
          <Summary job={job} profile={profile} />
        </div>
      </div>
      {props.error && <RequestNotice error={props.error} retry={props.onRetry} />}
      <footer className={styles.actions}>
        <Rating job={job} onRate={props.onRate} busy={busy} />
        <div className={styles.decisions}>
          <Button onClick={props.onPass} disabled={busy}>
            <ArrowLeft size={17} aria-hidden />
            Passar
          </Button>
          <span aria-hidden />
          <Button tone="primary" onClick={props.onSave} disabled={busy}>
            {job.savedAt ? 'Retirar' : 'Guardar'}
            <Bookmark fill={job.savedAt ? 'currentColor' : 'none'} aria-hidden size={16} />
          </Button>
        </div>
      </footer>
    </div>
  );
}

export function Detail(props: Props) {
  const reduce = useReducedMotion();
  const shift = props.direction === 'save' ? 1 : props.direction === 'pass' ? -1 : 0;
  const variants = {
    enter: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 12, scale: reduce ? 1 : 0.985 },
    rest: {
      opacity: 1,
      y: 0,
      x: 0,
      scale: 1,
      rotate: 0,
      transition: reduce ? { duration: 0 } : transitions.settle,
    },
    leave: (dir: number) =>
      reduce
        ? { opacity: 0, transition: { duration: 0 } }
        : {
            x: dir * 66,
            y: dir ? -22 : -6,
            rotate: dir * 2.15,
            scale: dir ? 0.958 : 0.995,
            opacity: 0,
            transition: transitions.exit,
          },
  };
  return (
    <section className={styles.container} aria-label="Detalhes da vaga">
      <AnimatePresence mode="popLayout" custom={shift} initial={false}>
        <motion.div
          key={props.job.id}
          className={styles.motion}
          custom={shift}
          variants={variants}
          initial="enter"
          animate="rest"
          exit="leave"
        >
          <JobBody {...props} />
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
