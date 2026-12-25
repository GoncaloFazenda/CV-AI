'use client';
import { accessLabels, vacancyLabels } from '../research-codes';
import { Glyph } from '../workspace/common';
import { auditPhases, type Audit } from './audit';
import { dateLabel, loadSources, type SourceGroup } from './source-groups';
import { usePreferenceData } from './use-preference';
import { VisitLink } from './visit-link';

function Changes({ entry }: { entry: Audit[string] | undefined }) {
  if (!entry?.changes.length) return null;
  return (
    <details className="changes">
      <summary>
        Alterações de acesso e estado
        <Glyph name="down" />
      </summary>
      <ul>
        {[...entry.changes].reverse().map(({ phase, date, from, to }, i) => {
          const labels: Readonly<Record<string, string>> =
            phase === 'vacancy' ? vacancyLabels : accessLabels;
          return (
            <li key={i}>
              <time dateTime={date}>{dateLabel(date)}</time> · {auditPhases[phase]} · {labels[from]}{' '}
              → {labels[to]}
            </li>
          );
        })}
      </ul>
    </details>
  );
}

function SourceCard({ group, audit }: { group: SourceGroup; audit: Audit }) {
  const { host, action, target, summary, dateTime, stamp, tooltip, offers, details } = group;
  const head = (
    <>
      <span className="siteName">{host}</span>
      <span className="siteBrief">{summary}</span>
      <time dateTime={dateTime} title={tooltip}>
        {stamp}
      </time>
    </>
  );
  return (
    <article className={action ? 'siteCard needsCheck' : 'siteCard'} data-site={host}>
      {offers.length || details.length ? (
        <details>
          <summary>
            {head}
            <Glyph name="down" />
          </summary>
          <div className="siteNotes">
            {details.map(({ text, note }) => (
              <div key={text + '\n' + note}>
                {text}
                {note && (
                  <>
                    <br />
                    {note}
                  </>
                )}
              </div>
            ))}
            {offers.map(({ id, source, label }) => (
              <div key={id}>
                {label} · {source.status} ·{' '}
                <time dateTime={source.date}>{dateLabel(source.date)}</time>
                <br />
                {source.form[1]}
                <Changes entry={audit[id]} />
              </div>
            ))}
          </div>
        </details>
      ) : (
        <div className="sitePlain">{head}</div>
      )}
      <VisitLink url={target} name={host} />
    </article>
  );
}

export function SourcesPage() {
  const view = usePreferenceData('sourcesList', loadSources);
  const attention = view?.groups.filter((group) => group.action) ?? [];
  const card = (group: SourceGroup) => (
    <SourceCard key={group.host} group={group} audit={view!.audit} />
  );
  return (
    <div
      className="preferencePane scroller"
      id="sourcesList"
      role="region"
      aria-label="Últimas verificações"
      tabIndex={0}
    >
      <p id="sourceWarning" role="status" hidden={!view?.warning}>
        O navegador não permitiu guardar as alterações das fontes.
      </p>
      <div className="searchHead">
        <h2>Fontes</h2>
        <p hidden={!view?.stamp}>
          {'Última consulta manual · '}
          <time id="checkedOn" dateTime={view?.dateTime}>
            {view?.stamp}
          </time>
        </p>
      </div>
      <div id="sourceRows">
        {attention.length > 0 && (
          <>
            <h3>A confirmar</h3>
            {attention.map(card)}
            <h3>Outras fontes</h3>
          </>
        )}
        {view?.groups.filter((group) => !group.action).map(card)}
      </div>
      <details className="criteria">
        <summary>
          Critérios de seleção
          <Glyph name="down" />
        </summary>
        <dl>
          <div>
            <dt>Função</dt>
            <dd>
              Frontend em React, Next.js e TypeScript, de júnior com experiência a intermédio.
              Seguem-se SvelteKit em contexto profissional e funções full-stack com Node.js,
              trabalho repartido e apoio da equipa.
            </dd>
          </div>
          <div>
            <dt>Localização</dt>
            <dd>
              Prioridade ao trabalho remoto a partir de Portugal. Nas vagas internacionais, o início
              do dia deve ficar entre as 06:00 e as 12:00 em Portugal continental. Nas híbridas, a
              deslocação fica por avaliar.
            </dd>
          </div>
          <div>
            <dt>Origem</dt>
            <dd>
              Europa inclui Portugal. América abrange o continente americano. Internacionais reúne
              anúncios de outras regiões e vagas explicitamente mundiais. O país só é indicado
              quando confirmado na publicação.
            </dd>
          </div>
          <div>
            <dt>Remuneração</dt>
            <dd>
              Mínimo de 1 200 € brutos por mês quando os valores são comparáveis. Aceita-se
              prestação de serviços. Mantêm-se as vagas sem valor anunciado.
            </dd>
          </div>
          <div>
            <dt>Idiomas</dt>
            <dd>
              Inglês nas vagas internacionais. Em Portugal também se aceita português. Nas vagas em
              Espanha, o inglês tem de ser suficiente. Outras línguas só são admitidas como
              preferência.
            </dd>
          </div>
        </dl>
      </details>
    </div>
  );
}
