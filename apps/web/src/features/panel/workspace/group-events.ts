import { dayOf } from '../dates';
import type { Entry } from './types';

type Group = { day: string; entry: Entry; earlier: Entry[] };

// Adjacent edits can share a summary only when they belong to the same
// draft on the same Lisbon day. Interleaved actions keep their order.
export function groupEvents(rows: readonly Entry[]) {
  const groups: Group[] = [];
  for (const item of [...rows].sort((a, b) => b.at - a.at || b.n - a.n)) {
    const day = dayOf(item.at);
    const last = groups.at(-1);
    if (
      last &&
      item.kind === 'edit' &&
      last.entry.kind === 'edit' &&
      last.entry.i === item.i &&
      day === last.day &&
      item.n + 1 === (last.earlier.at(-1) ?? last.entry).n
    ) {
      last.earlier.push(item);
    } else groups.push({ day, entry: item, earlier: [] });
  }
  return groups;
}
