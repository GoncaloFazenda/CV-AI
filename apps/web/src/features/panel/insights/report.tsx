import balances from '../data/fitBalances.json';
import { Glyph } from '../workspace/common';
import { livingPlans } from './forecast';
export { Budget } from './budget';

type Balance = {
  strengths: string[];
  checks: string[][];
  verdict: string;
  reason: string;
};
const index: Readonly<Record<string, Balance>> = balances;
export function getReport(id: string) {
  return {
    plan: Object.hasOwn(livingPlans, id) ? livingPlans[id] : undefined,
    evaluation: Object.hasOwn(index, id) ? index[id] : undefined,
  };
}

export function MatchSummary({ value }: { value: Balance }) {
  return (
    <section className="fitBalance" aria-labelledby="balanceTitle">
      <h3 id="balanceTitle">Balanço de encaixe</h3>
      <div className="balanceColumns">
        <div>
          <h4>O que joga a teu favor</h4>
          <ul className="balancePros">
            {value.strengths.map((text) => (
              <li key={text}>
                <Glyph name="check" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4>A confirmar ou a desenvolver</h4>
          <ul>
            {value.checks.map(([kind, text]) => (
              <li key={text}>
                <Glyph name={kind === 'Por confirmar' ? 'wait' : 'info'} />
                <span>
                  <strong>{kind}</strong> · {text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
