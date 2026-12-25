/** Same search semantics in the panel, the type-ahead and the landing page. */
export function normalizeSearch(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[\s._–—/-]/g, '');
}

export function searchIndex(job: { title: string; company: string; tech: readonly string[] }) {
  return [job.company, job.title, ...job.tech].map(normalizeSearch).join(' ');
}

export function queryTokens(value: string) {
  return value.split(/\s+/).map(normalizeSearch).filter(Boolean);
}

export function containsTerms(index: string, terms: readonly string[]) {
  return terms.every((term) => index.includes(term));
}
