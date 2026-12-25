export type Criterion = readonly [earned: number | null, explanation: string];
type Weight = readonly [name: string, maximum: number];

export const weights = [
  ['Tecnologias', 40],
  ['Nível e experiência', 25],
  ['Autonomia e backend', 15],
  ['Condições', 20],
] as const satisfies readonly Weight[];

// An absent criterion contributes to neither side of the ratio. Feedback is a separate record.
export function scoreOffer(parts: ReadonlyArray<Criterion> | undefined) {
  if (!parts || parts.length !== weights.length) return null;
  let points = 0;
  let base = 0;
  for (const [index, [earned]] of parts.entries()) {
    const weight = weights[index];
    if (earned === null || !weight) continue;
    if (!Number.isFinite(earned) || earned < 0 || earned > weight[1]) return null;
    points += earned;
    base += weight[1];
  }
  return base ? { parts, points, base, score: Math.round((100 * points) / base) } : null;
}
