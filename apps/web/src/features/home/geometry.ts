export type Span = {
  top: number;
  height: number;
  run: number;
};

// Keep a place in the story, rather than a number of pixels. Both the
// length of the previous chapters and the current chapter can change
// when a phone is rotated, the keyboard opens or motion is disabled.
export function reframe(
  previous: Span[],
  next: Span[],
  y: number,
  resume: (index: number) => number,
) {
  const index = previous.findLastIndex((stop) => y >= stop.top - 1);
  if (index < 0) return y;
  const from = previous[index]!;
  const to = next[index]!;
  const offset = Math.max(0, y - from.top);
  const passage = offset - from.run;

  // Beyond the story the FAQ and footer move by the sum of all the
  // changed heights. Keep the same line of text in view.
  if (passage >= from.height) return to.top + to.run + to.height + passage - from.height;
  if (from.run && passage <= 1) {
    return to.top + Math.min(1, offset / from.run) * to.run;
  }
  if (!from.run && to.run && offset <= from.height * 0.6) {
    return to.top + resume(index) * to.run;
  }
  return to.top + to.run + (passage / from.height) * to.height;
}
