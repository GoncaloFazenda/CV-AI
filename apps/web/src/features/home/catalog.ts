import { technologies } from '../panel/demo-search';
import { containsTerms, queryTokens, searchIndex } from '../panel/offer-search';
import candidates from '../panel/data/candidates.json';
import batch from '../panel/data/reviewedBatch.json';
import rubric from '../panel/data/rubric.json';
import { payment } from '../panel/payment';
import { scoreOffer, type Criterion } from '../panel/score';

export const total = candidates.length + batch.length;

const first = [
  'dge-trading-junior-frontend-developer',
  'volkswagen-group-services-28979',
  'act-4050c60f-44ad-4af3-88e4-d8fbd3653680',
];
function priority(id: string) {
  const index = first.indexOf(id);
  return index < 0 ? first.length : index;
}

// This projection runs only on the server. No local notes or personal
// profile data, and no client copy of the full editorial documents.
export const highlights = [...candidates, ...batch]
  .filter((job) => !('discovery' in job && job.discovery))
  .sort((a, b) => priority(a.id) - priority(b.id))
  .map((job) => {
    const index = searchIndex(job);
    const pay = payment(job);
    const parts = rubric[job.id as keyof typeof rubric]?.flatMap<Criterion>(([n, description]) =>
      (n === null || typeof n === 'number') && typeof description === 'string'
        ? [[n, description]]
        : [],
    );
    return {
      id: job.id,
      title: job.title,
      company: job.company,
      location: job.location,
      contract: 'contract' in job ? job.contract : undefined,
      parts,
      tags: job.tech,
      pay,
      percent: scoreOffer(parts)?.score ?? null,
      terms: technologies.filter((term) => containsTerms(index, queryTokens(term))),
      mode: 'hybrid' in job && job.hybrid ? ('hybrid' as const) : ('remote' as const),
      salary: !!pay,
    };
  });

export type Highlight = (typeof highlights)[number];
