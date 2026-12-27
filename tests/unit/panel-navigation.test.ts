import {
  legacyPanelPath,
  panelPath,
  panelSection,
  settingsPages,
  workspacePages,
  type PanelPage,
} from '../../apps/web/src/features/panel/routes';
import { groupEvents } from '../../apps/web/src/features/panel/workspace/group-events';
import type { Entry } from '../../apps/web/src/features/panel/workspace/types';

test('as áreas têm endereços únicos na demo e na conta, incluindo os dois históricos', () => {
  const keys = Object.keys({ ...workspacePages, ...settingsPages }) as PanelPage[];
  const paths = (['/explorar', '/vagas'] as const).flatMap((base) =>
    keys.map((page) => panelPath(base, page)),
  );
  expect(new Set(paths).size).toBe(16);
  expect(paths).toContain('/explorar/historico');
  expect(paths).toContain('/vagas/definicoes/pesquisas');
  expect(legacyPanelPath('/explorar', 'candidaturas')).toBe('/explorar/candidaturas');
  expect(legacyPanelPath('/vagas', 'triagem')).toBe('/vagas/triagem');
  expect(legacyPanelPath('/vagas', '//example.org')).toBeNull();
});

test('só se agrupam edições seguidas da mesma candidatura no mesmo dia em Lisboa', () => {
  const event = (n: number, time: string, kind: Entry['kind'] = 'edit', i = 0): Entry => ({
    i,
    n,
    at: Date.parse('2026-07-14T' + time + 'Z'),
    kind,
    version: n + 1,
    description: 'Teste',
    title: 'Vaga',
    company: 'Exemplo',
    active: false,
  });
  const input = [
    event(0, '22:59'),
    event(1, '23:00'),
    event(2, '23:01'),
    event(3, '23:02', 'review'),
    event(4, '23:03'),
    event(6, '23:04'),
    event(1, '23:05', 'edit', 2),
    event(7, '23:06'),
  ];
  const groups = groupEvents(input);
  expect(groups.map((g) => g.entry.n)).toEqual([7, 1, 6, 4, 3, 2, 0]);
  expect(groups.map((g) => g.earlier.length)).toEqual([0, 0, 0, 0, 0, 1, 0]);
  expect(groups.at(-1)?.day).toBe('2026-07-14');
  expect(groups.at(-2)?.day).toBe('2026-07-15');
  expect(input[0]?.n).toBe(0);
});

test('a primeira pintura usa a área indicada pela rota', () => {
  expect(panelSection(null)).toBe('inbox');
  expect(panelSection('candidaturas')).toBe('tasks');
  expect(panelSection('historico')).toBe('log');
  expect(panelSection('triagem')).toBe('find');
  expect(panelSection('definicoes')).toBe('settings');
  expect(panelSection('desconhecido')).toBe('inbox');
});
