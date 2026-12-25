import { dataKey, EditionError } from '../../apps/web/src/features/panel/catalog/protocol';
import { mergeEdition, readEdition } from '../../apps/web/src/features/panel/catalog/editions';
import { arrivalsKey } from '../../apps/web/src/features/panel/keys';
import {
  applyPreview,
  previewFile,
} from '../../apps/web/src/features/panel/settings/edition-preview';

const offer = {
  id: 'ext-teste',
  company: 'Equipa de teste',
  title: 'Programador',
  url: 'https://buzzvel.com/careers/ensaio-local',
  date: '2025-01-30',
  tech: ['React'],
  mode: 'remote',
  origin: 'pt',
  country: 'pt',
  language: 'pt',
  location: 'Portugal',
  requirements: 'React',
};
const visit = {
  title: 'Consulta de teste',
  url: offer.url,
  access: 'ok',
  reason: 'available',
  at: '2025-01-30T12:23:59Z',
  phase: 'ad',
};
const batch = { v: 1, jobs: [offer], searches: [visit] };
const existing = () => readEdition(JSON.stringify(batch));

test('uma correção preserva a chegada, atualiza a consulta no mesmo instante e mantém o original', () => {
  const next = { ...offer, date: '2025-01-31', title: 'Programador React' };
  const second = { ...offer, id: 'ext-segunda', url: offer.url + '-2' };
  const stored = existing();
  const { merged, added } = mergeEdition(stored, {
    v: 1,
    jobs: [next, second],
    searches: [{ ...visit, result: 'assess' }],
  });
  expect(added).toEqual(['ext-segunda']);
  expect(merged.jobs).toEqual([next, second]);
  expect(merged.searches).toEqual([{ ...visit, result: 'assess' }]);
  expect(stored).toEqual(batch);
});

test.each([
  ['URL repetido', { ...batch, jobs: [offer, { ...offer, id: 'ext-outro' }] }],
  ['ID repetido', { ...batch, jobs: [offer, offer] }],
  ['regresso a uma data anterior', { ...batch, jobs: [{ ...offer, date: '2024-12-05' }] }],
  ['calendário inválido', { ...batch, jobs: [{ ...offer, date: '2025-02-30' }] }],
  [
    'parâmetros no endereço',
    { ...batch, jobs: [{ ...offer, url: offer.url + '?utm_source=exemplo' }] },
  ],
  ['outros campos', { ...batch, profile: {} }],
  ['origem incoerente', { ...batch, jobs: [{ ...offer, country: 'es' }] }],
  ['registo sem motivo compatível', { ...batch, searches: [{ ...visit, access: 'partial' }] }],
  ['nenhum registo', { v: 1, jobs: [], searches: [] }],
] as const)('recusa %s', (_label, document) => {
  expect(() => mergeEdition(existing(), document)).toThrow(EditionError);
});
test('a pré-visualização não grava dados e a confirmação respeita alterações feitas noutro separador', async () => {
  const getItem = jest.fn<string | null, [string]>(() => null);
  const setItem = jest.fn();
  const storage = { getItem, setItem };
  const file = new File([JSON.stringify(batch)], 'edicao.json');
  const preview = await previewFile(file, storage);
  expect(preview.summary).toContain('buzzvel.com');
  expect(setItem).not.toHaveBeenCalled();
  getItem.mockReturnValue('{}');
  expect(() => applyPreview(storage, preview)).toThrow('Os dados mudaram');
  expect(setItem).not.toHaveBeenCalled();
});
test('se falhar a gravação, mantém as datas anteriores', async () => {
  const before = JSON.stringify({ 'ext-antiga': '2024-12-01' });
  const items = new Map([[arrivalsKey, before]]);
  const storage = {
    getItem(key: string) {
      return items.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      if (key === dataKey) throw Error('quota');
      items.set(key, value);
    },
  };
  const preview = await previewFile(new File([JSON.stringify(batch)], 'nova.json'), storage);
  expect(() => applyPreview(storage, preview)).toThrow('quota');
  expect(items.get(arrivalsKey)).toBe(before);
  expect(items.has(dataKey)).toBe(false);
});
