import type { Application, Entry, Feed, JobSummary, TriageRow } from './types';

type Offer = Pick<JobSummary, 'id' | 'company' | 'title'> & { fit?: string; aggregate?: boolean };
type Version = { v: number };
type Activity = { kind: Entry['kind']; packet: Version; at: number };
type RecordState = { read: boolean; flow: { packet: Version | null; events: readonly Activity[] } };

// Route views only need this read-only subset of the local session.
// Keep notes, profile fields, contact details and editing commands out of it.
type Jobs = {
  catalog: { jobs: readonly Offer[] };
  session: { active: number; records: readonly RecordState[] };
};
type Review = Jobs & {
  facts: { cardFacts(job: Offer): JobSummary['facts']; publisher(job: Offer): string };
  match: { estimate(index: number): { score: number } | undefined | null };
  facets: { reasonOf(job: Offer): string; reviewReasons: Readonly<Record<string, string>> };
};
type Progress = Jobs & {
  session: { idx(index: number): number };
  forms: { hasLocalForm(job: Offer): boolean };
  drafts: { when: Pick<Intl.DateTimeFormat, 'format'> };
};
type History = Jobs & {
  drafts: { eventFocus: number | null; eventNames: Readonly<Record<Entry['kind'], string>> };
};
type HistoryFilter = Extract<Feed, { page: 'log' }>['filter'];

function identity({ catalog, session }: Jobs, i: number) {
  const { company, title } = catalog.jobs[i]!;
  return { i, title, company, active: session.active === i };
}

export function selectTriage(state: Review, { ids }: { ids: readonly number[] }) {
  const { session, catalog, match, facts, facets } = state;
  const rows = ids.map<TriageRow>((i) => {
    const job = catalog.jobs[i]!;
    return {
      ...identity(state, i),
      id: job.id,
      read: session.records[i]!.read,
      score: match.estimate(i)?.score,
      facts: facts.cardFacts(job),
      publisher: facts.publisher(job),
      aggregate: !!job.aggregate,
      summary: job.fit ?? '',
      reason: facets.reviewReasons[facets.reasonOf(job)] ?? 'Condições',
    };
  });
  return { page: 'find' as const, rows };
}

export function selectApplications(state: Progress) {
  const { session, drafts, forms, catalog } = state;
  const rows: Application[] = [];
  for (const [i, { flow }] of session.records.entries()) {
    const stage = session.idx(i);
    if (!flow.packet || ![1, 2].includes(stage)) continue;
    const at = flow.events.at(-1)?.at ?? 0;
    const edited = flow.events.findLast((e) => e.kind === 'edit' || e.kind === 'prepare')?.at;
    rows.push({
      ...identity(state, i),
      draft: stage === 1,
      manual: !forms.hasLocalForm(catalog.jobs[i]!),
      version: flow.packet.v,
      at,
      when: drafts.when.format(stage === 1 ? (edited ?? at) : at),
    });
  }
  return { page: 'tasks' as const, rows };
}

export function selectHistory(state: History, { filter }: { filter: HistoryFilter }) {
  const { session, drafts } = state;
  const rows: Entry[] = [];
  for (const [i, { flow }] of session.records.entries()) {
    flow.events.forEach(({ kind, at, packet }, n) => {
      const type = ['review', 'approve', 'invalidate'].includes(kind) ? 'check' : 'work';
      if (filter !== 'all' && type !== filter) return;
      rows.push({
        ...identity(state, i),
        active: session.active === i && drafts.eventFocus === n,
        n,
        kind,
        at,
        description: drafts.eventNames[kind],
        version: packet.v,
      });
    });
  }
  return { page: 'log' as const, filter, rows };
}

// Each App Router leaf selects its own projection. The navigation controller
// is only responsible for mounting it and restoring focus and scroll.
export type FeedSelector = {
  find: typeof selectTriage;
  tasks: typeof selectApplications;
  log: typeof selectHistory;
};
