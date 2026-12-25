'use client';
import { useLayoutEffect, useState } from 'react';
import { usePanel } from '../controller';
import { Glyph } from '../workspace/common';
import type { ReportState } from './reader';

export function Insights() {
  const connect = usePanel();
  const [state, setState] = useState<ReportState>({ status: 'idle' });
  useLayoutEffect(() => connect().reports.subscribe(setState), [connect]);
  const ready = state.status === 'ready' ? state : null;
  const report = ready?.view.getReport(ready.offer.id);
  const evaluation = report?.evaluation;
  const plan = report?.plan;

  // Keep the advice element stable. The light effect observes this node,
  // and the mobile reader preserves the open folds across the two views.
  return (
    <>
      {state.status === 'loading' && (
        <p role="status" className="reportPending">
          A carregar a análise…
        </p>
      )}
      {state.status === 'unavailable' && (
        <div className="reportRetry" role="alert">
          <p>Não foi possível carregar a análise desta vaga.</p>
          <button
            type="button"
            className="glass pill secondary"
            onClick={() => connect().reports.show(state.offer)}
          >
            Tentar novamente
          </button>
        </div>
      )}
      <div id="balanceArea" hidden={!evaluation}>
        {ready && evaluation && <ready.view.MatchSummary value={evaluation} />}
      </div>
      <div id="localCosts" hidden={!plan}>
        {ready && plan && <ready.view.Budget key={ready.revision} plan={plan} />}
      </div>
      <section className="advice" aria-labelledby="readingTitle" hidden={!ready?.offer.fit}>
        <h3 id="readingTitle">
          <span className="glints" aria-hidden="true">
            <Glyph name="spark" />
            <Glyph name="spark" />
          </span>
          A minha leitura
        </h3>
        <p>
          {ready && ready.offer.fit && (
            <>
              <strong id="adviceLabel">{evaluation?.verdict ?? ready.offer.fit + '.'}</strong>{' '}
              {evaluation?.reason ?? ready.offer.advice}
            </>
          )}
        </p>
      </section>
    </>
  );
}
