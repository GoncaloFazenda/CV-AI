// Relative keys. createPanelStorage owns the account / local namespace.
export const arrivalsKey = 'cv-ai-local-arrivals-v1';
export const ratingsKey = 'cv-ai-local-fit-v1';
export const savedKey = 'cv-ai-local-catalog-v1';
export const ratingLabels = [
  'Não encaixa',
  'Encaixa pouco',
  'Razoável',
  'Bom encaixe',
  'Excelente encaixe',
] as const;

export function readRatings(value: Record<string, unknown>) {
  const result: Record<string, number> = Object.create(null);
  for (const [id, n] of Object.entries(value)) {
    if (typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= ratingLabels.length)
      result[id] = n;
  }
  return result;
}
