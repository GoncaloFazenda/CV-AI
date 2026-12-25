import type { Job, JobChange, NewJob, Profile, WorkMode } from '@cv-ai/contracts';

export const modeLabels: Record<WorkMode, string> = {
  hybrid: 'Híbrido',
  remote: 'Remoto',
  onsite: 'Presencial',
  unknown: 'Por confirmar',
};

export const views = ['unread', 'saved', 'read', 'all'] as const;
export type View = (typeof views)[number];
export type JobFilter = {
  view: View;
  mode: 'all' | WorkMode;
  paid: boolean;
  text: string;
  order: 'date' | 'match';
};

export const initialFilter: JobFilter = {
  view: 'unread',
  mode: 'all',
  paid: false,
  text: '',
  order: 'date',
};

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim();
}

export function uniqueTags(tags: readonly string[]) {
  const seen = new Set<string>();
  return tags
    .map((tag) => tag.trim())
    .filter((tag) => {
      const key = normalize(tag);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

// Preserve queries and anchors. Some career sites put the job identifier in them.
export function normalizeJob(input: NewJob): NewJob {
  return {
    ...input,
    technologies: uniqueTags(input.technologies),
    url: input.url ? new URL(input.url).href : null,
  };
}

export function updateJob(current: Job, change: JobChange, now: string): Job {
  function stamp(value: boolean | undefined, was: string | null) {
    if (value === undefined) return was;
    return value ? (was ?? now) : null;
  }
  return {
    ...current,
    readAt: stamp(change.read, current.readAt),
    savedAt: stamp(change.saved, current.savedAt),
    rating: change.rating === undefined ? current.rating : change.rating,
  };
}

export function inView(job: Job, view: View) {
  switch (view) {
    case 'unread':
      return !job.readAt && !job.savedAt;
    case 'saved':
      return !!job.savedAt;
    case 'read':
      return !!job.readAt;
    case 'all':
      return true;
  }
}

export function findJobs(jobs: readonly Job[], text: string) {
  const words = normalize(text).split(/\s+/).filter(Boolean);
  return jobs.filter((job) => {
    const search = normalize([job.title, job.company, job.location, ...job.technologies].join(' '));
    return words.every((word) => search.includes(word));
  });
}

// A transparent metric for the MVP. No rating, pay or location goes into it.
export function overlap(job: Pick<Job, 'technologies'>, profile: Pick<Profile, 'technologies'>) {
  const skills = new Set(profile.technologies.map(normalize));
  const tags = uniqueTags(job.technologies);
  const hits = tags.filter((tag) => skills.has(normalize(tag)));
  const percent = skills.size && tags.length ? Math.round((hits.length * 100) / tags.length) : null;
  return { hits, percent, total: tags.length };
}

export function dateFor(job: Job, view: View) {
  if (view === 'read' && job.readAt) return job.readAt;
  if (view === 'saved' && job.savedAt) return job.savedAt;
  return job.createdAt;
}

export function filterJobs(
  jobs: readonly Job[],
  filter: JobFilter,
  profile: Profile,
  readingId?: string | null,
) {
  // Keep the freshly opened card in place until the reader leaves or saves it.
  const results = findJobs(jobs, filter.text).filter(
    (job) =>
      (inView(job, filter.view) ||
        (filter.view === 'unread' && job.id === readingId && !job.savedAt)) &&
      (filter.mode === 'all' || filter.mode === job.workMode) &&
      (!filter.paid || !!job.salary),
  );
  const ranks = new Map(
    results.map((job) => [
      job.id,
      filter.order === 'match' ? (overlap(job, profile).percent ?? -1) : 0,
    ]),
  );
  return results.sort(
    (a, b) =>
      (ranks.get(b.id) ?? 0) - (ranks.get(a.id) ?? 0) ||
      dateFor(b, filter.view).localeCompare(dateFor(a, filter.view)) ||
      a.id.localeCompare(b.id),
  );
}
