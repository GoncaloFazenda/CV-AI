import { highlights, total } from '../../apps/web/src/features/home/catalog';
import {
  alternative,
  anySearch,
  findMatches,
  toggleTerm,
} from '../../apps/web/src/features/home/preferences';
import {
  readDemoSearch,
  searchLink,
  technologies,
  type DemoSearch,
} from '../../apps/web/src/features/panel/demo-search';
import {
  queryTokens,
  normalizeSearch,
  containsTerms,
  searchIndex,
} from '../../apps/web/src/features/panel/offer-search';

test('a seleção inicial apresenta vagas reais com os mesmos critérios do painel', () => {
  expect(total).toBe(111);
  expect(highlights).toHaveLength(59);
  expect(new Set(highlights.map((job) => job.id)).size).toBe(highlights.length);
  const matches = findMatches(highlights, { ...anySearch, terms: ['React', 'TypeScript'] });
  expect(matches).toHaveLength(47);
  expect(matches.slice(0, 3).map((offer) => offer.percent)).toEqual([88, 50, 80]);
  expect(findMatches(highlights, { ...anySearch, salary: true })).toHaveLength(13);
  expect(findMatches(highlights, { ...anySearch, mode: 'remote' })).toHaveLength(19);
});

test('as combinações de tecnologias, salário e regime chegam intactas à demonstração', () => {
  let checked = 0;
  const indexed = highlights.map(({ company, title, tags }) =>
    searchIndex({ company, title, tech: tags }),
  );
  for (const mode of ['all', 'remote', 'hybrid'] as const) {
    for (const salary of [true, false]) {
      for (let bits = 0; bits < 2 ** technologies.length; bits++) {
        const terms = technologies.filter((_, i) => bits & (1 << i));
        const query: DemoSearch = { mode, salary, terms };
        const url = new URL(searchLink(query), 'https://example.test');
        expect(url.search).toBe('');
        expect(url.pathname).toBe('/explorar');
        expect(readDemoSearch(url.hash)).toEqual(query);
        const tokens = queryTokens(query.terms.join(' '));
        const expected = highlights.filter(
          (job, i) =>
            containsTerms(indexed[i]!, tokens) &&
            (mode === 'all' || mode === job.mode) &&
            (!salary || !!job.pay),
        );
        const result = findMatches(highlights, query);
        expect(result.map((j) => j.id)).toEqual(expected.map((j) => j.id));
        if (!result.length)
          expect(
            findMatches(highlights, alternative(highlights, query).query).length,
          ).toBeGreaterThan(0);
        checked++;
      }
    }
  }
  expect(checked).toEqual(384);
});

test('os atalhos de pesquisa só aceitam o vocabulário da página inicial', () => {
  expect(readDemoSearch('#vaga=react')).toBeNull();
  expect(readDemoSearch('#pesquisa=React&regime=invalid')).toBeNull();
  expect(readDemoSearch('#pesquisa=React,React&regime=remote')).toBeNull();
  expect(readDemoSearch('#pesquisa=exemplo&regime=all')).toBeNull();
  expect(readDemoSearch('#pesquisa=SQL&regime=hybrid&salario=0')).toEqual({
    mode: 'hybrid',
    salary: false,
    terms: ['SQL'],
  });
  expect(toggleTerm(toggleTerm(anySearch, 'React'), 'React')).toEqual(anySearch);
  expect(normalizeSearch('Água / Front-End')).toEqual('aguafrontend');
});
