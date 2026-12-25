import type { Stage } from './use-walkthrough';
import { Segmented } from '@cv-ai/ui';
import styles from './tour.module.css';

const stops = [
  { value: 'compare', label: 'Comparar' },
  { value: 'decide', label: 'Escolher' },
  { value: 'track', label: 'Acompanhar' },
] as const;

function overview(count: number) {
  if (!count)
    return 'Compara estas três vagas de exemplo ou ajusta a pesquisa para encontrares outras.';
  if (count === 1)
    return 'Uma vaga reúne o que procuras. Confere as condições e as tecnologias da equipa.';
  if (count <= 3) return 'Compara o regime, o salário publicado e as tecnologias de cada equipa.';
  return (
    'Vê três das ' +
    count +
    ' vagas da tua pesquisa. Compara o regime, o salário e as tecnologias de cada equipa.'
  );
}

export function ChapterCopy({
  step,
  select,
  count,
  percent,
}: {
  step: Stage;
  select: (step: Stage) => void;
  count: number;
  percent: number | null;
}) {
  const messages = [
    {
      start: 'A tua pesquisa,',
      finish: 'vaga a vaga.',
      brief: count ? 'Compara condições e tecnologias.' : 'Vê três exemplos ou altera a pesquisa.',
      detail: overview(count),
    },
    {
      start: 'O que explica',
      finish: percent === null ? 'o encaixe?' : 'os ' + percent + '%?',
      brief: 'Abre os critérios do perfil de exemplo.',
      detail:
        'Explora cada critério para perceberes como a vaga se compara com o perfil de exemplo.',
    },
    {
      start: 'Do rascunho',
      finish: 'à aprovação.',
      brief: 'Só tu decides quando enviar.',
      detail: 'Acompanha cada revisão da candidatura. Só tu decides quando enviar.',
    },
  ];
  return (
    <div data-narration="" className={styles.about}>
      <div className={styles.editions}>
        {messages.map(({ start, finish, detail, brief }, index) => {
          const current = stops[index]!.value === step;
          return (
            <div key={start} aria-hidden={!current} className={styles.edition}>
              <h2 id={current ? 'process' : undefined}>
                {start} <br />
                <em>{finish}</em>
              </h2>
              <p>
                <span className={styles.long}>{detail}</span>
                <span className={styles.brief}>{brief}</span>
              </p>
            </div>
          );
        })}
      </div>
      <Segmented
        label="Como funciona"
        className={styles.switch}
        options={stops}
        value={step}
        onChange={select}
      />
    </div>
  );
}
