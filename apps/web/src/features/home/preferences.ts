import type { DemoSearch, Technology } from '../panel/demo-search';

export type SearchFacet = Omit<DemoSearch, 'mode'> & { mode: 'remote' | 'hybrid' };

export const anySearch: DemoSearch = { terms: [], mode: 'all', salary: false };

export function toggleTerm(query: DemoSearch, term: Technology) {
  const terms = query.terms.includes(term)
    ? query.terms.filter((t) => t !== term)
    : [...query.terms, term];
  return { ...query, terms };
}

export function findMatches<T extends SearchFacet>(offers: T[], choice: DemoSearch) {
  return offers.filter(
    (offer) =>
      (choice.mode === 'all' || choice.mode === offer.mode) &&
      (!choice.salary || offer.salary) &&
      choice.terms.every((term) => offer.terms.includes(term)),
  );
}

// In an empty search, try relaxing a single criterion before starting over.
// The user chooses whether to take the suggestion.
export function alternative(offers: SearchFacet[], choice: DemoSearch) {
  const suggestions = [
    { label: 'Incluir salários por confirmar', query: { ...choice, salary: false } },
    { label: 'Ver todos os regimes', query: { ...choice, mode: 'all' as const } },
    ...[...choice.terms]
      .reverse()
      .map((term) => ({ label: 'Retirar ' + term, query: toggleTerm(choice, term) })),
  ];
  return (
    suggestions.find(({ query }) => findMatches(offers, query).length) ?? {
      label: 'Limpar os filtros',
      query: anySearch,
    }
  );
}
