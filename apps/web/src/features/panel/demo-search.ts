export const technologies = ['React', 'TypeScript', 'Node.js', 'Python', 'SQL', 'Next.js'] as const;
export type Technology = (typeof technologies)[number];
export type Workplace = 'all' | 'remote' | 'hybrid';
export type DemoSearch = {
  terms: Technology[];
  mode: Workplace;
  salary: boolean;
};

export function searchFragment({ terms, mode, salary }: DemoSearch, vacancy?: string) {
  const params = new URLSearchParams({ pesquisa: terms.join(','), regime: mode });
  if (salary) params.set('salario', '1');
  if (vacancy) params.set('vaga', vacancy);
  return '#' + params.toString();
}

export function searchLink(preset: DemoSearch, vacancy?: string) {
  return '/explorar' + searchFragment(preset, vacancy);
}

// A one-use fragment never sends preferences to the server. Only the six
// displayed keywords can populate the search box. Matching the optional
// vacancy ID against the filtered catalogue is a separate step.
export function readDemoSearch(hash: string): DemoSearch | null {
  if (!hash.startsWith('#pesquisa=') || hash.length > 240) return null;
  const params = new URLSearchParams(hash.slice(1));
  const mode = params.get('regime');
  const raw = params.get('pesquisa')?.split(',').filter(Boolean) ?? [];
  const terms = technologies.filter((name) => raw.includes(name));
  if (mode !== 'all' && mode !== 'remote' && mode !== 'hybrid') return null;
  if (terms.length !== raw.length) return null;
  return { terms, mode, salary: params.get('salario') === '1' };
}
