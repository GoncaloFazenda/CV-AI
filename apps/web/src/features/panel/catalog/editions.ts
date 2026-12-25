import initial from '../data/candidates.json';
import reviewed from '../data/reviewedBatch.json';
import { canonicalUrl, type Search } from '../research-codes';
import { requireData, validateBatch, type Batch } from './validate';

const base = new Map(initial.map((job) => [job.id, canonicalUrl(job.source.url)]));
export function readEdition(raw: string | null): Batch {
  return raw ? validateBatch(JSON.parse(raw), base) : { v: 1, jobs: [], searches: [] };
}

// A saved edition may predate the reviewed collection. Keep the local ID so
// that reading, drafts and ratings still refer to the correct offer.
function completeCatalog(imported: Batch) {
  const ids = new Set(base.keys()),
    urls = new Set(base.values());
  for (const job of imported.jobs) {
    ids.add(job.id);
    urls.add(canonicalUrl(job.url));
  }
  return reviewed.filter((job) => {
    const url = canonicalUrl(job.source.url);
    if (ids.has(job.id) || urls.has(url)) return false;
    ids.add(job.id);
    urls.add(url);
    return true;
  });
}

export function additionalOffers(imported: Batch) {
  return structuredClone(completeCatalog(imported));
}

export function mergeEdition(imported: Batch, input: unknown) {
  const reserved = new Map(base);
  for (const job of completeCatalog(imported)) reserved.set(job.id, canonicalUrl(job.source.url));
  const batch = validateBatch(input, reserved);
  requireData(batch.jobs.length + batch.searches.length > 0, 'O ficheiro está vazio.');
  const items = new Map(imported.jobs.map((j) => [j.id, j]));
  const added: string[] = [];
  for (const j of batch.jobs) {
    const last = items.get(j.id);
    requireData(
      !last || (last.url === j.url && last.date <= j.date),
      'Uma edição exige o mesmo endereço e uma data igual ou mais recente.',
    );
    if (!last) added.push(j.id);
    items.set(j.id, j);
  }
  const log = new Map<string, Search>();
  for (const row of [...imported.searches, ...batch.searches])
    log.set(canonicalUrl(row.url) + ' ' + row.at, row);
  const merged = validateBatch(
    { v: 1, jobs: [...items.values()], searches: [...log.values()] },
    reserved,
  );
  return { batch, merged, added };
}
