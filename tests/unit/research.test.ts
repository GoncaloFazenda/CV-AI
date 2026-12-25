import { groupSearches, type Search } from '../../apps/web/src/features/panel/settings/ledger';
import { organizeSources } from '../../apps/web/src/features/panel/settings/source-groups';
import { readAudit, updateAudit } from '../../apps/web/src/features/panel/settings/audit';
import {
  accessTypes,
  searchPhases,
  results,
  reasonLabels,
} from '../../apps/web/src/features/panel/research-codes';
import initial from '../../apps/web/src/features/panel/data/initialSearches.json';

const visit: Search = {
  url: 'https://example.org/dev/',
  title: 'Teste',
  at: '2026-07-14T21:00:00Z',
  phase: 'ad',
  access: 'ok',
  reason: 'available',
  result: 'added',
};
const gated: Search = {
  ...visit,
  url: 'https://example.org/dev',
  at: '2026-07-14T22:00:00Z',
  access: 'partial',
  reason: 'login',
  result: undefined,
};

test('a última consulta do dia conserva a decisão e as mudanças de acesso, mesmo com fuso de verão', () => {
  const next = { ...visit, at: '2026-07-14T23:15:00Z' };
  const rows = groupSearches([gated, next, visit]);
  expect(rows).toHaveLength(2);
  expect(rows[1]).toMatchObject({
    day: '2026-07-14',
    result: 'added',
    changes: ['23:00:00 · Consultado → Acesso parcial (Pede sessão)'],
  });
  expect(rows[0]).toMatchObject({
    day: '2026-07-15',
    changes: ['00:15:00 · Acesso parcial (Pede sessão) → Consultado'],
  });
  expect(organizeSources(rows, []).groups).toHaveLength(1);
});

test('as fontes distinguem uma sessão exigida e uma hora desconhecida', () => {
  const rows = groupSearches([
    gated,
    { ...visit, url: 'https://example.org/another', at: '2026-07-14' },
  ]);
  const { groups, dateTime, stamp } = organizeSources(rows, []);
  expect(groups).toHaveLength(1);
  expect(groups[0]).toMatchObject({
    target: gated.url,
    action: 'Pede sessão para consultar a página.',
    stamp: '14/07/2026',
  });
  expect(dateTime).toBe('2026-07-14');
  expect(stamp).toBe('14/07/2026');
  expect(organizeSources([], []).groups).toEqual([]);
});

test('os códigos das consultas da edição local têm sempre legenda', () => {
  for (const row of [...initial.latest, ...initial.previous]) {
    expect(Object.hasOwn(accessTypes, row.access)).toBe(true);
    expect(Object.hasOwn(searchPhases, row.phase)).toBe(true);
    expect(Object.hasOwn(reasonLabels, row.reason)).toBe(true);
    if (row.result) expect(Object.hasOwn(results, row.result)).toBe(true);
  }
});
const sample = (sequence: number, status = 'available') =>
  ({
    candidates: [{ id: 'one', source: { date: '2026-12-01' } }],
    observations: {
      one: { sequence, read: [status, 'Testar'], form: ['unknown', 'Teste'], vacancy: 'open' },
    },
  }) as const;

test('uma visita não repete o registo e uma edição mais antiga não desfaz uma transição', () => {
  const first = updateAudit({}, sample(1));
  const second = updateAudit(first, sample(2, 'login'));
  expect(updateAudit(second, sample(2, 'login'))).toBe(second);
  expect(updateAudit(second, sample(1))).toBe(second);
  expect(first.one?.changes).toHaveLength(0);
  expect(second.one?.changes).toEqual([
    { phase: 'read', date: '2026-12-01', from: 'available', to: 'login' },
  ]);
});

test('um histórico ilegível é preservado sem encobrir as fontes da edição atual', () => {
  const storage = { getItem: () => '{broken', setItem: jest.fn() };
  expect(readAudit(storage, sample(1)).warning).toBe(true);
  expect(storage.setItem).not.toHaveBeenCalled();
});
