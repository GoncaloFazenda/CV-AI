import type { PanelFrame } from './mount';
import type { Vacancy } from '../workspace/types';
export type ListView = { root: HTMLElement; jobs: Vacancy[]; committed(): () => void };
export function visitJobs(frame: PanelFrame, publish: (view: ListView) => void): () => void;
