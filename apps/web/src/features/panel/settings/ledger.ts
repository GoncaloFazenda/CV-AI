import { dayOf, localHour } from '../dates';
import { canonicalUrl, accessTypes, reasonLabels, type Search } from '../research-codes';
import type { PanelFrame } from '../behaviour/mount';
import { getCatalog } from '../behaviour/catalog';
import initial from '../data/initialSearches.json';

export type { Search } from '../research-codes';
export type Visit = Search & { day: string; changes: readonly string[] };

function status(row: Search) {
  return (
    accessTypes[row.access][0] + (row.access === 'ok' ? '' : ' (' + reasonLabels[row.reason] + ')')
  );
}

// One row per publication and Lisbon day. Preserve changes of access,
// including those between consecutive days, and keep the latest known result.
export function groupSearches(entries: readonly Search[]) {
  const byDay = new Map<string, Visit>();
  const latest = new Map<string, Visit>();
  for (const row of [...entries].sort((a, b) => a.at.localeCompare(b.at))) {
    const day = dayOf(row.at);
    const url = canonicalUrl(row.url);
    const key = day + ' ' + url;
    const previous = latest.get(url);
    const same = byDay.get(key);
    const changes = [...(same?.changes ?? [])];
    if (previous && (previous.access !== row.access || previous.reason !== row.reason)) {
      const time = localHour(row.at);
      changes.push((time ? time + ' · ' : '') + status(previous) + ' → ' + status(row));
    }
    const current = { ...row, day, changes, result: row.result ?? same?.result };
    latest.set(url, current);
    byDay.set(key, current);
  }
  return [...byDay.values()].sort((a, b) => b.at.localeCompare(a.at));
}

const ledgers = new WeakMap<PanelFrame, readonly Visit[]>();

export function visits(frame: PanelFrame) {
  const existing = ledgers.get(frame);
  if (existing) return existing;
  const { reviewedBatch, imported } = getCatalog(frame);
  const reviewed = reviewedBatch.map<Search>(({ source, company, title, verify }) => ({
    url: source.url,
    at: source.date,
    title: company + ' · ' + title,
    phase: 'ad',
    access: 'ok',
    reason: 'available',
    result: verify ? 'assess' : 'added',
    note: source.searchNote,
  }));
  // The bundled edition is checked in tests. Imported entries have already
  // passed the stricter URL, time and status validation of the catalogue.
  const rows = groupSearches([
    ...(initial.latest as Search[]),
    ...reviewed,
    ...(initial.previous as Search[]),
    ...imported.searches,
  ]);
  ledgers.set(frame, rows);
  return rows;
}
