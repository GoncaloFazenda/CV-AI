/** @jest-environment jsdom */
import { scoreOffer } from '../../apps/web/src/features/panel/score';
import { payment } from '../../apps/web/src/features/panel/payment';
import { createPanelStorage } from '../../apps/web/src/features/panel/storage';
import initial from '../../apps/web/src/features/panel/data/candidates.json';
import additions from '../../apps/web/src/features/panel/data/reviewedBatch.json';
import observations from '../../apps/web/src/features/panel/data/observations.json';
import rubric from '../../apps/web/src/features/panel/data/rubric.json';
import balances from '../../apps/web/src/features/panel/data/fitBalances.json';

test('o catálogo usa IDs persistentes e os critérios referem-se à mesma vaga', () => {
  const jobs = [...initial, ...additions];
  const ids = jobs.map((j) => j.id);
  const links = jobs.map((j) => j.source.url.replace(/\/$/, ''));
  expect(ids).toHaveLength(111);
  expect(new Set(ids).size).toBe(ids.length);
  expect(new Set(links).size).toBe(ids.length);
  for (const id of ids) {
    for (const table of [observations, rubric, balances])
      expect(Object.hasOwn(table, id)).toBe(true);
  }
});

test('um critério desconhecido sai do denominador e um zero observado conta', () => {
  expect(
    scoreOffer([
      [35, 'A'],
      [20, 'B'],
      [null, 'C'],
      [0, 'D'],
    ]),
  ).toMatchObject({ points: 55, base: 85, score: 65 });
  expect(
    scoreOffer([
      [null, ''],
      [null, ''],
      [null, ''],
      [null, ''],
    ]),
  ).toBeNull();
  expect(scoreOffer(undefined)).toBeNull();
  expect(
    scoreOffer([
      [41, 'A'],
      [20, 'B'],
      [null, 'C'],
      [0, 'D'],
    ]),
  ).toBeNull();
});

test('a remuneração conserva valor, unidade e reservas sem assumir um período', () => {
  expect(payment({ pay: 'Não indicado' })).toBeNull();
  expect(payment({ pay: '11–14,28 € brutos/h' })).toEqual({
    amount: '11–14,28 €',
    name: 'Valor bruto por hora',
    note: '',
  });
  expect(payment({ pay: '£40 000–65 000' })).toEqual({
    amount: '£40 000–65 000',
    name: 'Salário',
    note: 'Período por confirmar',
  });
  expect(payment({ pay: 'Até 45 000 € brutos/ano', payNote: 'Inclui variável' })).toEqual({
    amount: 'Até 45 000 €',
    name: 'Salário bruto anual',
    note: 'Inclui variável',
  });
});

test('o painel local e duas contas não partilham a chave das avaliações', () => {
  const local = createPanelStorage();
  const a = createPanelStorage('test-a');
  const b = createPanelStorage('test-b');
  local.setItem('test-fit', '2');
  a.setItem('test-fit', '5');
  expect(b.getItem('test-fit')).toBeNull();
  expect(createPanelStorage('test-a').getItem('test-fit')).toBe('5');
  expect(local.getItem('test-fit')).toBe('2');
});
