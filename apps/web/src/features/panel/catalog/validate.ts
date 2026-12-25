import {
  accessTypes,
  canonicalUrl,
  searchPhases,
  reasonLabels,
  results,
  type Search,
} from '../research-codes';
import { countries, usStates } from './markets';
import { EditionError, maxBytes, publicPaths } from './protocol';

type ImportedOffer = {
  id: string;
  url: string;
  date: string;
  company: string;
  title: string;
  tech: string[];
  location: string;
  mode: 'remote' | 'hybrid';
  origin: 'pt' | 'eu' | 'america' | 'foreign' | 'unknown';
  language: 'en' | 'pt' | 'unknown';
  country?: keyof typeof countries;
  usState?: string;
  requirements: string;
  valued?: string;
};
export type Batch = { v: 1; jobs: ImportedOffer[]; searches: Search[] };

export function requireData(test: unknown, why: string): asserts test {
  if (!test) throw new EditionError(why);
}

function hasKey<T extends object>(record: T, key: unknown): key is keyof T {
  return typeof key === 'string' && Object.hasOwn(record, key);
}
function shape(obj: unknown, keys: string): asserts obj is Record<string, unknown> {
  const allowed = keys.split(' ');
  requireData(
    obj &&
      typeof obj === 'object' &&
      Object.getPrototypeOf(obj) === Object.prototype &&
      Object.keys(obj).every((k) => allowed.includes(k)),
    'Estrutura ou campo desconhecido.',
  );
}
function validText(s: unknown, max: number): s is string {
  return (
    typeof s === 'string' &&
    !!s.trim() &&
    s.length <= max &&
    !/[<>"&\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(s)
  );
}
function publicUrl(raw: unknown): asserts raw is string {
  requireData(
    validText(raw, 500) && raw.startsWith('https://') && URL.canParse(raw),
    'É necessária uma ligação pública HTTPS.',
  );
  const u = new URL(raw);
  requireData(
    hasKey(publicPaths, u.hostname) &&
      publicPaths[u.hostname].test(canonicalUrl(u.pathname)) &&
      raw === u.origin + u.pathname &&
      !u.port,
    'Endereço fora dos caminhos públicos permitidos.',
  );
}

function validateOffer(j: unknown): asserts j is ImportedOffer {
  shape(
    j,
    'id url date company title tech location mode origin requirements valued language country usState',
  );
  publicUrl(j.url);
  requireData(
    validText(j.id, 70) && /^ext-[a-z0-9-]+$/.test(j.id),
    'Identificador de vaga inválido.',
  );
  requireData(
    typeof j.origin === 'string' &&
      ['pt', 'eu', 'america', 'foreign', 'unknown'].includes(j.origin) &&
      (j.mode === 'remote' || j.mode === 'hybrid') &&
      (j.language === 'en' ||
        j.language === 'unknown' ||
        (j.language === 'pt' && j.origin === 'pt')),
    'Origem, regime ou idioma inválido.',
  );
  if ('country' in j) {
    requireData(
      hasKey(countries, j.country) &&
        (j.country === 'pt' ? j.origin === 'pt' : countries[j.country][1] === j.origin),
      'País e origem incompatíveis.',
    );
    requireData(
      j.country !== 'es' || j.language === 'en',
      'Em Espanha, confirma que o inglês é suficiente.',
    );
  }
  if ('usState' in j)
    requireData(j.country === 'us' && hasKey(usStates, j.usState), 'Estado dos EUA inválido.');
  requireData(
    [j.company, j.title, j.location].every((s) => validText(s, 140)) &&
      validText(j.requirements, 1800) &&
      (!('valued' in j) || validText(j.valued, 1200)),
    'Texto de anúncio inválido.',
  );
  requireData(
    Array.isArray(j.tech) &&
      j.tech.length > 0 &&
      j.tech.length <= 30 &&
      j.tech.every((t) => validText(t, 36)),
    'Lista de tecnologias inválida.',
  );
  requireData(
    typeof j.date === 'string' &&
      /^\d{4}-\d\d-\d\d$/.test(j.date) &&
      Date.parse(j.date) <= Date.now() + 3600000 &&
      new Date(j.date).toISOString().slice(0, 10) === j.date,
    'Data do anúncio inválida.',
  );
}

const combinations: Record<Search['access'], readonly Search['reason'][]> = {
  ok: ['available'],
  partial: ['login', 'script', 'redirect', 'unknown', 'restricted'],
  none: ['temporary', 'unknown'],
  blocked: ['restricted'],
};
function validateSearch(row: unknown): asserts row is Search {
  shape(row, 'url at title phase access reason result note');
  publicUrl(row.url);
  requireData(
    typeof row.at === 'string' &&
      /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(row.at) &&
      Date.parse(row.at) <= Date.now() &&
      new Date(row.at).toISOString() === row.at.slice(0, -1) + '.000Z',
    'Hora inválida ou futura. Usa segundos e UTC.',
  );
  requireData(
    validText(row.title, 170) && (!('note' in row) || validText(row.note, 650)),
    'Título ou nota inválida.',
  );
  requireData(
    hasKey(searchPhases, row.phase) &&
      hasKey(accessTypes, row.access) &&
      hasKey(reasonLabels, row.reason) &&
      (!('result' in row) || hasKey(results, row.result)),
    'Código de pesquisa desconhecido.',
  );
  requireData(
    combinations[row.access].includes(row.reason) && (row.access !== 'blocked' || row.note),
    'Motivo incompatível ou bloqueio sem justificação.',
  );
}

export function validateBatch(data: unknown, originals: ReadonlyMap<string, string>): Batch {
  shape(data, 'v searches jobs');
  requireData(
    data.v === 1 &&
      Array.isArray(data.jobs) &&
      Array.isArray(data.searches) &&
      data.jobs.length <= 250 &&
      data.searches.length <= 5000,
    'Formato ou quantidade de registos inválidos.',
  );
  const ids = new Set(originals.keys()),
    urls = new Set(originals.values());
  const jobs: ImportedOffer[] = [],
    searches: Search[] = [];
  for (const raw of data.jobs) {
    const job: unknown = raw;
    validateOffer(job);
    const url = canonicalUrl(job.url);
    requireData(!ids.has(job.id) && !urls.has(url), 'Identificador ou anúncio repetido.');
    ids.add(job.id);
    urls.add(url);
    jobs.push(job);
  }
  for (const raw of data.searches) {
    const row: unknown = raw;
    validateSearch(row);
    searches.push(row);
  }
  requireData(JSON.stringify(data).length <= maxBytes, 'A atualização ultrapassa o limite local.');
  return { v: 1, jobs, searches };
}
