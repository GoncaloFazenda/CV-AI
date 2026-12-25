import { getCatalog, type CheckedOffer } from '../behaviour/catalog';
import type { PanelFrame } from '../behaviour/mount';
import { localHour } from '../dates';
import { siteOf } from '../domains';
import { accessTypes, canonicalUrl, reasonLabels, searchPhases } from '../research-codes';
import { visits, type Visit } from './ledger';
import { readAudit } from './audit';

const rank = { ok: 0, partial: 1, none: 2, blocked: 3 };

function sourceSummary(row: Visit, offers: CheckedOffer[], openList: boolean) {
  if (openList && row.access === 'partial') return 'Acesso parcial · lista regional disponível';
  if (
    row.reason === 'unknown' &&
    row.phase === 'ad' &&
    offers.some((j) => j.source.read[0] === 'available' && j.source.form[0] === 'unknown')
  )
    return 'Formulário · Destino por confirmar';
  const suffix =
    row.access === 'ok'
      ? 'Consultado'
      : row.access === 'none' && row.reason === 'unknown'
        ? 'Sem resposta'
        : row.access === 'blocked'
          ? 'Bloqueado'
          : reasonLabels[row.reason];
  return searchPhases[row.phase] + ' · ' + suffix;
}

function sourceGroup(host: string, rows: Visit[], offers: CheckedOffer[], day: string) {
  const last = rows[0]!;
  const session = rows.find((row) => row.reason === 'login');
  const pending = offers.find((job) => job.source.check);
  const login = offers.find((job) => job.source.form[0] === 'login');
  const openList = rows.find((row) => row.phase === 'list' && row.access === 'ok');
  const target =
    session?.url ||
    login?.source.url ||
    pending?.source.url ||
    offers[0]?.source.url ||
    openList?.url ||
    last.url;
  const worst =
    session ?? rows.reduce((prior, r) => (rank[r.access] > rank[prior.access] ? r : prior));
  const action = session
    ? 'Pede sessão para consultar ' + (session.phase === 'form' ? 'o formulário' : 'a página') + '.'
    : login
      ? 'A candidatura pede início de sessão.'
      : pending
        ? pending.company + ' · ' + pending.source.check
        : '';
  const details = new Map<string, { text: string; note: string }>();
  for (const row of rows) {
    if (row.access === 'ok' && row.phase !== 'spec' && row.phase !== 'list') continue;
    const text = [
      row.title,
      searchPhases[row.phase],
      row.reason === 'unknown' ? accessTypes[row.access][0] : reasonLabels[row.reason],
    ].join(' · ');
    const note = row.phase === 'list' ? (row.note ?? '') : '';
    details.set(text + '\n' + note, { text, note });
  }
  const knownTime = rows.some((row) => row.day === last.day && !localHour(row.at))
    ? ''
    : localHour(last.at);
  const companies = new Map<string, number>();
  for (const offer of offers) companies.set(offer.company, (companies.get(offer.company) ?? 0) + 1);
  return {
    host,
    target,
    action,
    summary: action || sourceSummary(worst, offers, !!openList),
    offers: offers.map(({ id, company, title, source }) => ({
      id,
      source,
      label: (companies.get(company) ?? 0) > 1 ? company + ' · ' + title : company,
    })),
    details: [...details.values()],
    stamp: last.day === day && knownTime ? knownTime.slice(0, 5) : dateLabel(last.day),
    dateTime: knownTime ? last.at : last.day,
    tooltip: last.day + (knownTime ? ' · ' + knownTime : ''),
  };
}
export const dateLabel = (day: string) => day.split('-').reverse().join('/');
export type SourceGroup = ReturnType<typeof sourceGroup>;

export function organizeSources(rows: readonly Visit[], jobs: readonly CheckedOffer[]) {
  const latest = rows[0];
  if (!latest) return { groups: [], stamp: '', dateTime: undefined };
  const hosts = new Map<string, Map<string, Visit>>();
  const related = new Map<string, CheckedOffer[]>();
  for (const row of rows) {
    const host = siteOf(row.url);
    const links = hosts.get(host) ?? new Map<string, Visit>();
    const id = canonicalUrl(row.url);
    if (!links.has(id)) links.set(id, row);
    hosts.set(host, links);
  }
  for (const job of jobs) {
    const host = siteOf(job.source.url);
    const list = related.get(host) ?? [];
    list.push(job);
    related.set(host, list);
  }
  const groups = Array.from(hosts, ([host, links]) =>
    sourceGroup(host, [...links.values()], related.get(host) ?? [], latest.day),
  );
  const exact = !rows.some((row) => row.day === latest.day && !localHour(row.at));
  return {
    groups,
    stamp: dateLabel(latest.day) + (exact ? ' · ' + localHour(latest.at).slice(0, 5) : ''),
    dateTime: exact ? latest.at : latest.day,
  };
}

export function loadSources(frame: PanelFrame) {
  const catalog = getCatalog(frame);
  return { ...organizeSources(visits(frame), catalog.jobs), ...readAudit(frame.storage, catalog) };
}
