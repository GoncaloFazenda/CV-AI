import type { CheckedOffer, SourceCatalogue } from '../behaviour/catalog';
import type { PanelStorage } from '../storage';

const auditKey = 'cv-ai-local-sources-v1';
export const auditPhases = {
  read: 'Ler anúncio',
  form: 'Abrir formulário',
  vacancy: 'Estado da vaga',
} as const;
type Phase = keyof typeof auditPhases;
type Check = Record<Phase, string> & { date: string; sequence: number };
type Change = { date: string; phase: Phase; from: string; to: string };
export type Audit = Record<CheckedOffer['id'], { last: Check; changes: readonly Change[] }>;

function isAudit(value: unknown): value is Audit {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.values(value).every((row) => {
    if (!row?.last || typeof row.last.date !== 'string' || !Array.isArray(row.changes))
      return false;
    return row.changes.every(
      (event: Partial<Change> | null) =>
        event &&
        typeof event.date === 'string' &&
        typeof event.phase === 'string' &&
        Object.hasOwn(auditPhases, event.phase) &&
        typeof event.from === 'string' &&
        typeof event.to === 'string',
    );
  });
}

// Opening a tab is not a new verification. Only facts from a newer edition
// (or a later sequence on the same day) can add an audit entry.
export function updateAudit(
  existing: Audit,
  { candidates, observations }: Pick<SourceCatalogue, 'candidates' | 'observations'>,
) {
  let next = existing;
  for (const { id, aggregate, source } of candidates) {
    const evidence = observations[id];
    if (aggregate || !evidence) continue;
    const snapshot: Check = {
      date: evidence.date ?? source.date,
      sequence: evidence.sequence || source.sequence || 1,
      read: evidence.read[0],
      form: evidence.form[0],
      vacancy: evidence.vacancy,
    };
    const previous = existing[id];
    if (previous) {
      const { last } = previous;
      if (
        last.date > snapshot.date ||
        (last.date === snapshot.date && (last.sequence || 1) >= snapshot.sequence)
      )
        continue;
    }
    const changes = [...(previous?.changes ?? [])];
    if (previous) {
      for (const phase of Object.keys(auditPhases) as Phase[]) {
        const from = previous.last[phase];
        const to = snapshot[phase];
        if (from && from !== to) changes.push({ date: snapshot.date, phase, from, to });
      }
    }
    if (next === existing) next = { ...existing };
    next[id] = { last: snapshot, changes };
  }
  return next;
}

export function readAudit(
  storage: PanelStorage,
  catalog: Pick<SourceCatalogue, 'candidates' | 'observations'>,
) {
  let audit: Audit = {};
  try {
    const value: unknown = JSON.parse(storage.getItem(auditKey) ?? '{}');
    if (!isAudit(value)) return { audit, warning: true };
    audit = updateAudit(value, catalog);
    if (audit !== value) storage.setItem(auditKey, JSON.stringify(audit));
    return { audit, warning: false };
  } catch {
    return { audit, warning: true };
  }
}
