// Distances, never elapsed time. The same position has the same composition
// after a fling, a scrollbar drag, a pause, or a reversal.
export function portion(from: number, to: number, position: number) {
  return Math.min(1, Math.max(0, (position - from) / (to - from)));
}

export function ease(from: number, to: number, position: number) {
  const x = portion(from, to, position);
  return x * x * (3 - 2 * x);
}

export function handover(position: number, start: number, stop: number) {
  const at = portion(start, stop, position);
  return {
    at,
    // Preserve a readable plateau either side of every anchor.
    leaving: ease(0.116, 0.795, at),
    joining: ease(0.21, 0.89, at),
    remain: 1 - ease(0.57, 0.82, at),
    reveal: ease(0.035, 0.18, at),
  };
}

// The first two beats occupy one scene each. The third unfolds its own
// three milestones. The targets are inside still intervals, not on cuts.
export type Beat = 0 | 1 | 2 | 3 | 4;
export const application = {
  positions: [0.05, 0.41, 0.72, 0.848, 0.985],
  sample(at: number) {
    const step: Beat = at < 0.233 ? 0 : at < 0.598 ? 1 : at < 0.785 ? 2 : at < 0.917 ? 3 : 4;
    return {
      step,
      values: {
        unfold: ease(0.06, 0.385, at),
        follow: ease(0.454, 0.744, at),
        connection: ease(0.72, 0.848, at) + ease(0.848, 0.985, at),
      },
    };
  },
};

export type Visit = 0 | 1 | 2 | 3;
// Visit each skyline at one salary before comparing the three budgets.
export const citiesTour = {
  positions: [0, 0.385, 0.685, 0.97],
  sample(at: number) {
    const step: Visit = at < 0.214 ? 0 : at < 0.535 ? 1 : at < 0.832 ? 2 : 3;
    return {
      step,
      values: {
        panorama: ease(0.105, 0.323, at) + ease(0.425, 0.645, at),
        outlook: ease(0.73, 0.949, at),
        journey: at,
      },
    };
  },
};
