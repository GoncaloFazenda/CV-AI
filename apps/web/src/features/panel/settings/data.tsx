'use client';
import { usePanelBase } from '../controller';
import { ratingLabels } from '../keys';
import type { PanelFrame } from '../behaviour/mount';
import { usePreferenceData } from './use-preference';
import { EditionPicker } from './edition-picker';
import { EditionProtocol } from './edition-protocol';

function dataTools(frame: PanelFrame) {
  const ratings = Object.entries(frame.ratings()).map(([id, value]) => ({
    id,
    value,
    label: ratingLabels[value - 1],
  }));
  return { storage: frame.storage, ratings, reset: frame.confirmReset };
}
function exportRatings(ratings: ReturnType<typeof dataTools>['ratings']) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify({ v: 1, ratings }, null, 2)], { type: 'application/json' }),
  );
  link.download = 'avaliacoes-locais.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 4000);
}

export function LocalDataPage() {
  const account = usePanelBase() === '/vagas';
  const tools = usePreferenceData('localData', dataTools);
  return (
    <div
      className="scroller preferencePane"
      id="localData"
      tabIndex={0}
      role="region"
      aria-label="Dados locais"
    >
      <nav aria-label="Mais no CV-AI" className="panelLinks">
        <a href={account ? '/conta' : '/inicio'}>
          {account ? 'Gerir conta e vagas pessoais' : 'Início e acesso à conta'}
        </a>
        <a href="/sistema">Sistema visual</a>
      </nav>
      <h2>Dados locais</h2>
      <section>
        <h3>As tuas avaliações</h3>
        <p>
          Guarda uma cópia em JSON com o identificador da vaga e a tua avaliação. Só partilhas o
          ficheiro se o entregares a alguém.
        </p>
        <button
          className="glass pill"
          id="exportRatings"
          disabled={!tools?.ratings.length}
          onClick={() => tools && exportRatings(tools.ratings)}
        >
          Exportar avaliações
        </button>
      </section>
      <section>
        <h3>Atualizar vagas e pesquisas</h3>
        <p>
          Escolhe um JSON de confiança com dados públicos. As alterações ficam neste navegador. O
          catálogo original, os rascunhos e as avaliações mantêm-se.
        </p>
        <EditionPicker storage={tools?.storage} />
        <EditionProtocol />
      </section>
      <div className="sourcesFooter">
        <button className="glass pill" id="reset" disabled={!tools} onClick={tools?.reset}>
          <svg className="icon" aria-hidden="true" focusable="false">
            <use href="#i-reset" />
          </svg>
          Repor dados locais
        </button>
      </div>
    </div>
  );
}
