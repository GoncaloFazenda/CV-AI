import { useGuidedScene } from './use-guided-scene';
import { application } from './timing';

const stages = ['compare', 'decide', 'track'] as const;
export type Stage = (typeof stages)[number];

function indexOf(step?: Stage) {
  return step === 'track' ? 2 : step === 'decide' ? 1 : 0;
}

export function useWalkthrough(initialStep?: Stage) {
  const {
    section,
    scene,
    step: beat,
    go,
    reduce,
  } = useGuidedScene(application, indexOf(initialStep));
  return {
    section,
    scene,
    reduce,
    step: stages[Math.min(2, beat)]!,
    select: (value: Stage) => go(indexOf(value)),
    milestone: Math.max(0, beat - 2),
    showMilestone: (index: number) => go(index === 2 ? 4 : index === 1 ? 3 : 2),
  };
}
