import {
  ChevronRight,
  BriefcaseBusiness,
  Check,
  Clock3,
  FileText,
  Info,
  MapPin,
} from 'lucide-react';
import { Flyout, Meter, Surface, Tag } from '@cv-ai/ui';
import { useIsPresent } from 'motion/react';
import { weights } from '../panel/score';
import { normalizeSearch } from '../panel/offer-search';
import type { Highlight } from './catalog';
import { frameControls } from './use-guided-scene';
import type { Stage } from './use-walkthrough';
import styles from './tour.module.css';

const milestones = [
  {
    Icon: FileText,
    title: 'Rascunho',
    detail: 'Guarda a primeira versão e volta a editar quando quiseres.',
  },
  {
    Icon: Clock3,
    title: 'Revisão',
    detail: 'Confere as respostas e o currículo antes de aprovar.',
  },
  {
    Icon: Check,
    title: 'Aprovação',
    detail: 'A versão aprovada fica em Pendentes até confirmares o envio.',
  },
] as const;

function Breakdown({ job, active }: { job: Highlight; active: boolean }) {
  return (
    <div
      className={styles.scores}
      aria-hidden={!active}
      inert={!active}
      {...(active ? frameControls : {})}
    >
      {weights.map(([name, outOf], index) => {
        const [points, note] = job.parts?.[index] ?? [null, 'Critério por confirmar.'];
        return (
          <Flyout
            dismissOnScroll
            key={name + String(active)}
            label={name}
            side="top"
            align="center"
            className={styles.note}
            trigger={
              <button type="button" onPointerDown={(event) => event.stopPropagation()}>
                {name} <Info aria-hidden size={14} />
                <span aria-hidden>
                  <i style={{ width: points === null ? 0 : (points / outOf) * 100 + '%' }} />
                </span>
                <b>{points ?? '—'}</b> / {outOf}
              </button>
            }
          >
            <strong>{name}</strong>
            <p>{note}</p>
          </Flyout>
        );
      })}
    </div>
  );
}

function FollowUp({
  active,
  index,
  show,
}: {
  active: boolean;
  index: number;
  show: (index: number) => void;
}) {
  return (
    <div
      className={styles.history}
      aria-hidden={!active}
      inert={!active}
      {...(active ? frameControls : {})}
    >
      <span>Exemplo de acompanhamento</span>
      <ol>
        {milestones.map(({ Icon, title }, i) => (
          <li key={title} data-past={i < index}>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => show(i)}
              aria-pressed={i === index}
            >
              <span>
                <Icon size={16} aria-hidden />
              </span>
              {title}
              <ChevronRight size={17} aria-hidden />
            </button>
          </li>
        ))}
      </ol>
      <p role="status">
        <span key={index}>{milestones[index]!.detail}</span>
      </p>
    </div>
  );
}

export function Preview({
  job,
  step,
  terms,
  milestone,
  showMilestone,
}: {
  job: Highlight;
  step: Stage;
  terms: string[];
  milestone: number;
  showMilestone: (index: number) => void;
}) {
  const requested = terms.map(normalizeSearch);
  const matches = (tag: string) => requested.includes(normalizeSearch(tag));
  const tags = [...job.tags].sort((a, b) => Number(matches(b)) - Number(matches(a))).slice(0, 4);
  const initials = job.company
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('');
  const visible = useIsPresent();
  return (
    <Surface className={styles.card} inert={!visible} aria-hidden={!visible}>
      <div className={styles.company}>
        <span className={styles.avatar} aria-hidden>
          {initials}
        </span>
        <div>
          <h3>{job.title}</h3>
          <span>{job.company}</span>
        </div>
      </div>
      <div className={styles.content}>
        <div
          className={styles.description}
          aria-hidden={step !== 'compare'}
          inert={step !== 'compare'}
        >
          <div className={styles.info}>
            <MapPin size={16} aria-hidden />
            {job.location}
          </div>
          {job.contract && (
            <div className={styles.info}>
              <BriefcaseBusiness size={16} aria-hidden />
              {job.contract === 'A acordar' ? 'Contrato a acordar' : job.contract}
            </div>
          )}
          {job.pay && (
            <div className={styles.pay}>
              {job.pay.name}
              <strong>{job.pay.amount.replace('–', '\u202f–\u202f')}</strong>
              {job.pay.note}
            </div>
          )}
          <div className={styles.tags}>
            {tags.map((tag) => (
              <Tag key={tag} matched={matches(tag)}>
                {matches(tag) && <Check size={12} aria-hidden />}
                {tag}
              </Tag>
            ))}
          </div>
        </div>
        <Breakdown active={step === 'decide'} job={job} />
        <FollowUp active={step === 'track'} index={milestone} show={showMilestone} />
        {job.percent !== null && (
          <div
            className={styles.score}
            aria-hidden={step === 'track'}
            data-tone={job.percent < 60 ? 'low' : job.percent < 75 ? 'mid' : 'high'}
          >
            <div>
              <span>
                Encaixe <small>· Perfil de exemplo</small>
              </span>
              <strong>{job.percent}%</strong>
            </div>
            <Meter label="Encaixe no perfil de exemplo" value={job.percent} />
          </div>
        )}
      </div>
    </Surface>
  );
}
