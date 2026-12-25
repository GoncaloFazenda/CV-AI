import type { payment } from '../payment';
type JobReference = { i: number; title: string; company: string; active: boolean };

export type JobSummary = Omit<JobReference, 'active'> & {
  id: string;
  score?: number;
  facts: { place: string; mode: string; pay: ReturnType<typeof payment> };
  publisher: string;
};
export type Vacancy = JobSummary & { tags: readonly string[]; signal?: string };
export type TriageRow = JobSummary & {
  active: boolean;
  read: boolean;
  aggregate: boolean;
  summary: string;
  reason: string;
};
export type Application = JobReference & {
  version: number;
  draft: boolean;
  manual: boolean;
  at: number;
  when: string;
};
export type Entry = JobReference & {
  n: number;
  at: number;
  kind: 'approve' | 'invalidate' | 'review' | 'prepare' | 'edit' | 'erase';
  version: number;
  description: string;
};
export type Feed =
  | { page: 'find'; rows: TriageRow[] }
  | { page: 'tasks'; rows: Application[] }
  | { page: 'log'; filter: 'work' | 'check' | 'all'; rows: Entry[] };
export type FeedUpdate<T extends Feed['page']> = {
  root: HTMLElement;
  entries: Extract<Feed, { page: T }>;
  emptyLabel: string;
  committed(): void;
};
