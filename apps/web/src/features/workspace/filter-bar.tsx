import { ArrowDownWideNarrow, Coins, SlidersHorizontal } from 'lucide-react';
import { Button, Segmented, SelectMenu } from '@cv-ai/ui';
import { workMode, type Job } from '@cv-ai/contracts';
import { inView, modeLabels, views, type JobFilter, type View } from '@cv-ai/core';
import { Search } from './search';
import styles from './workspace.module.css';

const names = { unread: 'Por ler', saved: 'Guardadas', read: 'Lidas', all: 'Todas' };
const modes = [
  { value: 'all' as const, label: 'Regime', icon: <SlidersHorizontal size={15} /> },
  ...workMode.options.map((value) => ({ value, label: modeLabels[value] })),
];
const order = [
  { value: 'date', label: 'Mais recentes', icon: <ArrowDownWideNarrow size={16} /> },
  { value: 'match', label: 'Maior encaixe', icon: <ArrowDownWideNarrow size={16} /> },
] as const;

type Props = {
  jobs: Job[];
  filter: JobFilter;
  destination?: View;
  apply: (next: Partial<JobFilter>) => void;
  onPick: (job: Job) => void;
};

export function FilterBar({ jobs, filter, destination, apply, onPick }: Props) {
  return (
    <div className={styles.filters} data-destination={destination}>
      <Search
        key={filter.text}
        applied={filter.text}
        jobs={jobs}
        onSearch={(text) => apply({ text, view: text ? 'all' : filter.view })}
        onPick={onPick}
      />
      <Segmented
        label="Mostrar vagas"
        options={views.map((value) => ({
          value,
          label: names[value],
          count: jobs.filter((job) => inView(job, value)).length,
        }))}
        value={filter.view}
        onChange={(view) => apply({ view })}
      />
      <div className={styles.refine}>
        <SelectMenu
          label="Regime"
          value={filter.mode}
          options={modes}
          onChange={(mode) => apply({ mode })}
        />
        <SelectMenu
          label="Ordenação"
          value={filter.order}
          options={order}
          onChange={(order) => apply({ order })}
        />
        <Button
          className={styles.paid}
          aria-pressed={filter.paid}
          aria-label="Só com salário"
          onClick={() => apply({ paid: !filter.paid })}
        >
          <Coins size={16} />
          <span>Salário</span>
        </Button>
      </div>
    </div>
  );
}
