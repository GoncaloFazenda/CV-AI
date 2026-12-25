import {
  selectApplications,
  selectHistory,
  selectTriage,
} from '../../apps/web/src/features/panel/workspace/selectors';

const packet = { v: 2, values: { note: 'Texto de teste' } };
const events = [
  { at: 100, kind: 'prepare', packet: { v: 1 } },
  { at: 300, kind: 'edit', packet },
  { at: 400, kind: 'review', packet },
] as const;
const state = {
  catalog: { jobs: [{ id: 'one', title: 'Developer', company: 'Exemplo', fit: 'Um exemplo' }] },
  session: { active: 0, idx: () => 1, records: [{ read: true, flow: { packet, events } }] },
  drafts: {
    when: { format: String },
    eventFocus: 2,
    eventNames: {
      prepare: 'Criado',
      edit: 'Editado',
      review: 'Revisto',
      approve: 'Aprovado',
      invalidate: 'Anulado',
      erase: 'Apagado',
    },
  },
  forms: { hasLocalForm: () => true },
  facts: {
    cardFacts: () => ({ place: 'Portugal', mode: 'Remoto', pay: null }),
    publisher: () => 'Exemplo',
  },
  facets: { reviewReasons: { stack: 'Tecnologias' }, reasonOf: () => 'stack' },
  match: { estimate: () => ({ score: 80 }) },
};

test('a vista de candidaturas não recebe os campos editáveis nem inclui rascunhos apagados', () => {
  const result = selectApplications(state);
  expect(result.rows).toEqual([
    {
      i: 0,
      title: 'Developer',
      company: 'Exemplo',
      active: true,
      manual: false,
      version: 2,
      draft: true,
      at: 400,
      when: '300',
    },
  ]);
  const removed = {
    ...state,
    session: { ...state.session, records: [{ read: true, flow: { packet: null, events } }] },
  };
  expect(selectApplications(removed).rows).toHaveLength(0);
  expect(selectHistory(removed, { filter: 'all' }).rows).toHaveLength(3);
});

test('as revisões e as edições têm filtros e foco próprios', () => {
  const work = selectHistory(state, { filter: 'work' }).rows;
  expect(work.map((e) => e.n)).toEqual([0, 1]);
  expect(work.every((e) => !e.active)).toBe(true);
  const reviews = selectHistory(state, { filter: 'check' }).rows;
  expect(reviews).toHaveLength(1);
  expect(reviews[0]).toMatchObject({ active: true, description: 'Revisto', version: 2, n: 2 });
  expect(JSON.stringify([...work, ...reviews])).not.toContain('Texto de teste');
});

test('a triagem recebe só os índices escolhidos e os dados públicos de cada anúncio', () => {
  expect(selectTriage(state, { ids: [] }).rows).toEqual([]);
  const data = selectTriage(state, { ids: [0] });
  expect(data.rows[0]).toMatchObject({
    id: 'one',
    active: true,
    score: 80,
    reason: 'Tecnologias',
    read: true,
  });
  expect(JSON.stringify(data)).not.toContain('Texto de teste');
});
