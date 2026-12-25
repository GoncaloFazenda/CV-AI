import {
  dateFor,
  filterJobs,
  findJobs,
  inView,
  initialFilter,
  normalizeJob,
  overlap,
  uniqueTags,
  updateJob,
} from '@cv-ai/core';
import type { Job, Profile } from '@cv-ai/contracts';

const seen = '2026-03-15T10:00:00.000Z';
const old = '2026-02-11T08:30:00.000Z';
const first: Job = {
  id: '11111111-2222-4444-8111-333333333333',
  title: 'Engenheiro de Software',
  company: 'Íris',
  location: 'Évora',
  workMode: 'hybrid',
  salary: '35 €/hora',
  url: null,
  description: '',
  technologies: ['React', 'TypeScript', 'Git'],
  createdAt: old,
  readAt: null,
  savedAt: null,
  rating: null,
};
const second: Job = {
  ...first,
  id: '22222222-2222-4444-8111-333333333333',
  title: 'Product Designer',
  salary: null,
  technologies: ['Figma'],
  workMode: 'remote',
  createdAt: seen,
};
const profile: Profile = {
  name: 'Teste',
  role: '',
  location: 'Lisboa',
  technologies: ['React', 'TypeScript', 'react'],
};

test('o marcador rápido não inventa uma leitura e sai da fila', () => {
  const marked = updateJob(first, { saved: true }, seen);
  expect(marked.readAt).toBeNull();
  expect(inView(marked, 'saved')).toBe(true);
  expect(inView(marked, 'unread')).toBe(false);
  expect(inView(marked, 'read')).toBe(false);
  expect(inView(updateJob(marked, { saved: false }, seen), 'unread')).toBe(true);
});
test('a primeira leitura é estável e as marcas são independentes', () => {
  const read = updateJob(first, { read: true }, old);
  const saved = updateJob(read, { read: true, saved: true, rating: 4 }, seen);
  expect(saved).toMatchObject({ readAt: old, savedAt: seen, rating: 4 });
  expect(inView(saved, 'read')).toBe(true);
  expect(inView(saved, 'saved')).toBe(true);
  expect(dateFor(saved, 'saved')).toBe(seen);
  expect(dateFor(saved, 'read')).toBe(old);
  const revised = updateJob(saved, { rating: null, read: false }, seen);
  expect(revised).toMatchObject({ readAt: null, savedAt: seen, rating: null });
  expect(first.readAt).toBeNull();
});
test('ordena por data até o utilizador pedir a comparação, sem alterar a lista inicial', () => {
  const jobs = [first, second];
  expect(filterJobs(jobs, { ...initialFilter, view: 'all' }, profile)).toEqual([second, first]);
  expect(filterJobs(jobs, { ...initialFilter, order: 'match' }, profile)).toEqual(jobs);
  expect(jobs[0]).toBe(first);
  expect(filterJobs(jobs, { ...initialFilter, mode: 'remote', paid: true }, profile)).toEqual([]);
  expect(filterJobs(jobs, { ...initialFilter, paid: true, text: 'Evora React' }, profile)).toEqual([
    first,
  ]);
});
test('a pesquisa ignora acentos e inclui empresa e tecnologia', () => {
  expect(findJobs([first, second], 'iris  figma')).toEqual([second]);
  expect(findJobs([first], 'TYPESCRIPT engenheiro')).toEqual([first]);
});
test('a métrica não usa salário, avaliação ou localização e não inventa zero quando faltam dados', () => {
  expect(overlap(first, profile)).toEqual({ percent: 67, hits: ['React', 'TypeScript'], total: 3 });
  const rated = { ...first, salary: '100 €', rating: 5, location: 'Porto' };
  expect(overlap(rated, profile)).toEqual(overlap(first, profile));
  expect(overlap(first, { technologies: [] }).percent).toBeNull();
  expect(overlap({ technologies: [] }, profile).percent).toBeNull();
  expect(overlap(second, profile).percent).toBe(0);
});
test('a normalização conserva identificadores do anúncio, grafia e ordem dos termos', () => {
  expect(uniqueTags([' React ', 'React', 'react', '', 'C++', 'C#'])).toEqual([
    'React',
    'C++',
    'C#',
  ]);
  expect(normalizeJob({ ...first, url: 'https://EXAMPLE.ORG/jobs?id=10#staff' }).url).toBe(
    'https://example.org/jobs?id=10#staff',
  );
});
