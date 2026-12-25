'use client';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Inbox, Plus } from 'lucide-react';
import { Button, Empty, Sheet, Surface, transitions } from '@cv-ai/ui';
import { FilterBar } from './filter-bar';
import { DecisionFeedback, type Feedback } from './decision-feedback';
import type { Job, JobChange, Profile } from '@cv-ai/contracts';
import { dateFor, filterJobs, inView, initialFilter, type JobFilter } from '@cv-ai/core';
import type { WorkspaceClient } from './client';
import { JobCard } from './card';
import { Detail, type Direction } from './detail';
import { RequestNotice } from '../../shared/request-notice';
import styles from './workspace.module.css';

type Props = {
  jobs: Job[];
  profile: Profile;
  client: WorkspaceClient;
  first: string | null;
  notice: string;
  clearNotice: () => void;
  add: () => void;
};
type Update = {
  job: Job;
  change: JobChange;
  intent: 'read' | 'bookmark' | 'pass' | 'save' | 'rating' | 'toggle';
};
const small = '(max-width: 860px)';
function subscribe(refresh: () => void) {
  const media = window.matchMedia(small);
  media.addEventListener('change', refresh);
  return () => media.removeEventListener('change', refresh);
}

function divider(job: Job, filter: JobFilter, previous?: Job) {
  if (filter.order !== 'date') return null;
  const date = new Date(dateFor(job, filter.view));
  if (previous && date.toDateString() === new Date(dateFor(previous, filter.view)).toDateString())
    return null;
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const title =
    filter.view === 'read' ? 'Lidas' : filter.view === 'saved' ? 'Guardadas' : 'Adicionadas';
  const suffix =
    date.toDateString() === today.toDateString()
      ? 'hoje'
      : date.toDateString() === yesterday.toDateString()
        ? 'ontem'
        : 'a ' + new Intl.DateTimeFormat('pt-PT', { dateStyle: 'medium' }).format(date);
  return title + ' ' + suffix;
}

export function Board({ jobs, profile, client, first, notice, clearNotice, add }: Props) {
  const mobile = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(small).matches,
    () => false,
  );
  const reduce = useReducedMotion();
  const cache = useQueryClient();
  const list = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<JobFilter>(initialFilter);
  const [selection, setSelection] = useState<string | null>(first);
  const [expanded, setExpanded] = useState(false);
  const [direction, setDirection] = useState<Direction>('browse');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [lastOpened, setLastOpened] = useState<string | null>(null);
  const [lastFocus, setLastFocus] = useState<HTMLElement | null>(null);

  const modal = mobile || expanded;
  const results = filterJobs(jobs, filter, profile, lastOpened === selection ? lastOpened : null);
  const current = results.find((job) => job.id === selection) ?? (mobile ? undefined : results[0]);
  const index = current ? results.indexOf(current) : -1;
  const message = feedback?.message || notice;

  useEffect(() => {
    if (!message) return;
    const timeout = setTimeout(() => {
      setFeedback(null);
      clearNotice();
    }, 3600);
    return () => clearTimeout(timeout);
  }, [message, feedback, clearNotice]);

  function close() {
    setExpanded(false);
    if (mobile) {
      setSelection(null);
      setLastOpened(null);
    }
    requestAnimationFrame(() => {
      if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
      else list.current?.focus({ preventScroll: true });
    });
  }

  function apply(next: Partial<JobFilter>) {
    setFilter((old) => ({ ...old, ...next }));
    setSelection(null);
    setLastOpened(null);
    setDirection('browse');
    list.current?.scrollTo({ top: 0 });
  }

  function finish(result: Job, request: Update) {
    const { change, intent } = request;
    if (intent === 'read') return;
    if (intent === 'rating') {
      setFeedback({ message: result.rating ? 'Avaliação guardada.' : 'Avaliação retirada.' });
      return;
    }
    const bookmark = intent === 'save' || intent === 'bookmark';
    const destination = bookmark && result.savedAt ? 'saved' : result.readAt ? 'read' : 'unread';
    const action = bookmark
      ? result.savedAt
        ? 'Guardada'
        : 'Retirada de Guardadas'
      : result.readAt
        ? 'Marcada como lida'
        : 'Marcada como por ler';
    setFeedback({ message: action + ' · ' + result.company, destination });
    if (result.id === current?.id) {
      const advance = intent === 'pass' || (intent === 'save' && !!change.saved);
      if (advance || !inView(result, filter.view)) {
        const next = results[index + 1] ?? results[index - 1];
        setDirection(intent === 'pass' ? 'pass' : change.saved ? 'save' : 'browse');
        const reading = !!next && modal && advance && !next.readAt;
        setLastOpened(reading ? next.id : null);
        setSelection(next?.id ?? null);
        if (reading) mutation.mutate({ job: next, change: { read: true }, intent: 'read' });
        if (!next && modal) close();
      } else if (intent === 'toggle') {
        setLastOpened(null);
      }
    }
  }

  const mutation = useMutation({
    mutationFn: (action: Update) => client.change(action.job.id, action.change),
    onSuccess: (job, request) => {
      cache.setQueryData<Job[]>(['jobs'], (rows) =>
        rows?.map((row) => (row.id === job.id ? job : row)),
      );
      finish(job, request);
    },
  });
  const busy = mutation.isPending;
  function show(job: Job, fromSearch = false) {
    if (busy) return;
    if (fromSearch) setFilter({ ...initialFilter, view: 'all' });
    if (!modal || !current) setLastFocus(document.activeElement as HTMLElement | null);
    setDirection('browse');
    setSelection(job.id);
    setLastOpened(job.id);
    if (!job.readAt) mutation.mutate({ job, change: { read: true }, intent: 'read' });
    if (fromSearch || !mobile)
      requestAnimationFrame(() => {
        const node = list.current?.querySelector('[data-entry="' + job.id + '"]');
        node?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'instant' : 'smooth' });
      });
  }
  const prev = results[index - 1],
    next = results[index + 1];
  const retry = () => {
    if (mutation.variables) mutation.mutate(mutation.variables);
  };
  const actionError = mutation.error;
  const flash = <DecisionFeedback message={message} destination={feedback?.destination} />;
  const detail = current && (
    <Detail
      job={current}
      profile={profile}
      busy={busy}
      mobile={mobile}
      expanded={expanded}
      direction={direction}
      onExpand={() => {
        if (expanded) {
          close();
          return;
        }
        setLastFocus(document.activeElement as HTMLElement);
        if (!current.readAt) show(current);
        setExpanded(true);
      }}
      onClose={close}
      previous={prev ? () => show(prev) : undefined}
      next={next ? () => show(next) : undefined}
      onRate={(rating) => mutation.mutate({ job: current, intent: 'rating', change: { rating } })}
      onPass={() => mutation.mutate({ job: current, intent: 'pass', change: { read: true } })}
      onSave={() =>
        mutation.mutate({
          job: current,
          intent: 'save',
          change: current.savedAt ? { saved: false } : { read: true, saved: true },
        })
      }
      error={actionError}
      onRetry={retry}
    />
  );

  return (
    <main className={styles.board}>
      <div className={styles.rail}>
        <FilterBar
          jobs={jobs}
          filter={filter}
          destination={feedback?.destination}
          apply={apply}
          onPick={(job) => show(job, true)}
        />
        {actionError && !current && <RequestNotice error={actionError} retry={retry} />}
        <div
          className={styles.list}
          id="lista"
          ref={list}
          tabIndex={-1}
          aria-label="Lista de vagas"
          role="region"
        >
          <AnimatePresence initial={false} mode="popLayout">
            {results.map((job, position) => {
              const title = divider(job, filter, results[position - 1]);
              return (
                <motion.div
                  key={job.id}
                  layout={reduce ? false : 'position'}
                  data-entry={job.id}
                  initial={{ opacity: 0, y: reduce ? 0 : 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: reduce ? 1 : 0.976 }}
                  transition={reduce ? { duration: 0 } : transitions.reveal}
                >
                  {title && <div className={styles.divider}>{title}</div>}
                  <JobCard
                    job={job}
                    profile={profile}
                    selected={current?.id === job.id}
                    busy={busy && mutation.variables?.job.id === job.id}
                    onSelect={() => show(job)}
                    onBookmark={() =>
                      mutation.mutate({ job, change: { saved: !job.savedAt }, intent: 'bookmark' })
                    }
                    onRead={() =>
                      mutation.mutate({ job, change: { read: !job.readAt }, intent: 'toggle' })
                    }
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>
          {!results.length && (
            <Surface>
              {jobs.length ? (
                <Empty
                  icon={<Inbox />}
                  title="Sem vagas nesta vista"
                  action={
                    <Button onClick={() => apply({ ...initialFilter, view: 'all' })}>
                      Ver todas
                    </Button>
                  }
                >
                  Muda os filtros ou volta à lista completa.
                </Empty>
              ) : (
                <Empty
                  icon={<Inbox />}
                  title="A tua lista está vazia"
                  action={
                    <Button onClick={add}>
                      <Plus size={16} />
                      Adicionar vaga
                    </Button>
                  }
                >
                  Começa por guardar o cargo e a empresa de um anúncio.
                </Empty>
              )}
            </Surface>
          )}
        </div>
      </div>
      {!modal &&
        (detail || (
          <Surface className={styles.blank} level="reading">
            <Empty title="Escolhe uma vaga" icon={<Inbox size={28} />}>
              Os detalhes e a comparação com o teu perfil aparecem aqui.
            </Empty>
          </Surface>
        ))}
      <Sheet
        open={modal && !!current}
        title={current?.title ?? 'Vaga'}
        onOpenChange={(open) => {
          if (!open) close();
        }}
        overlayClassName={styles.dialogOverlay}
        className={styles.dialog}
        customHeader
      >
        {modal && detail}
        {modal && flash}
      </Sheet>
      {(!modal || !current) && flash}
    </main>
  );
}
