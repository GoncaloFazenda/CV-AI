import type { PanelFrame } from './mount';
import type { Search } from '../settings/ledger';

export type Observation = {
  date?: string;
  sequence?: number;
  vacancy: string;
  read: readonly [status: string, note: string];
  form: readonly [status: string, note: string];
};

export type CheckedOffer = {
  id: string;
  title: string;
  company: string;
  source: Observation & {
    url: string;
    date: string;
    status: string;
    check?: string;
  };
};

export type SourceCatalogue = {
  jobs: readonly CheckedOffer[];
  candidates: readonly {
    id: string;
    aggregate?: boolean;
    source: { date: string; sequence?: number };
  }[];
  observations: Readonly<Record<string, Observation>>;
  reviewedBatch: readonly {
    title: string;
    company: string;
    verify?: boolean;
    source: { url: string; date: string; searchNote?: string };
  }[];
  imported: { searches: readonly Search[] };
};

// The read-only projection used by the two research routes.
export function getCatalog(frame: PanelFrame): SourceCatalogue;
