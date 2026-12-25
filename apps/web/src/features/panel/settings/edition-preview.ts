import { dataKey, EditionError, maxBytes } from '../catalog/protocol';
import { dayOf } from '../dates';
import { siteOf } from '../domains';
import { arrivalsKey } from '../keys';
import type { PanelStorage } from '../storage';

export type Preview = {
  summary: string;
  baseline: string | null;
  serialized: string;
  added: string[];
};
export const suspended =
  'Não foi possível ler os dados adicionais. A importação está suspensa para proteger o conteúdo guardado.';

export async function inspectExisting(storage: PanelStorage) {
  const raw = storage.getItem(dataKey);
  if (!raw) return;
  const { readEdition } = await import('../catalog/editions');
  readEdition(raw);
}

export async function previewFile(file: File, storage: PanelStorage): Promise<Preview> {
  if (file.size > maxBytes || !/\.json$/i.test(file.name))
    throw new EditionError('Escolhe um JSON até 1,8 MB.');
  const baseline = storage.getItem(dataKey);
  const input: unknown = JSON.parse(await file.text());
  const { readEdition, mergeEdition } = await import('../catalog/editions');
  const { batch, merged, added } = mergeEdition(readEdition(baseline), input);
  const domains = new Set([...batch.jobs, ...batch.searches].map((row) => siteOf(row.url)));
  const summary =
    'Vagas a integrar ou atualizar · ' +
    batch.jobs.length +
    '  —  Consultas · ' +
    batch.searches.length +
    '\n' +
    [...domains].join(' · ');
  return { summary, baseline, added, serialized: JSON.stringify(merged) };
}

// Check for another tab before writing anything. A failed quota check must
// not leave new arrival dates attached to an edition that was never applied.
export function applyPreview(storage: PanelStorage, preview: Preview) {
  if (storage.getItem(dataKey) !== preview.baseline)
    throw new EditionError('Os dados mudaram. Recarrega a página antes de aplicar.');
  const previous = storage.getItem(arrivalsKey);
  if (!preview.added.length) {
    storage.setItem(dataKey, preview.serialized);
    return;
  }
  const arrivals = JSON.parse(previous ?? '{}');
  if (!arrivals || typeof arrivals !== 'object' || Array.isArray(arrivals))
    throw new EditionError('Não foi possível confirmar as datas das vagas neste navegador.');
  for (const id of preview.added) arrivals[id] = dayOf(Date.now());
  storage.setItem(arrivalsKey, JSON.stringify(arrivals));
  try {
    storage.setItem(dataKey, preview.serialized);
  } catch (error) {
    storage.setItem(arrivalsKey, previous ?? '{}');
    throw error;
  }
}
