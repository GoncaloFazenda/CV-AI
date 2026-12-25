import { Fragment, useState } from 'react';
import { Arrival, Evidence } from './evidence';
import { Bill, Chevron, Fold } from './fold';
import {
  cityById,
  forecast,
  labels,
  digits,
  unit,
  range,
  price,
  type Forecast,
  type Plan,
} from './forecast';

function Money({
  amount,
  scenario,
  signed = false,
}: {
  amount: number | number[];
  scenario: Forecast;
  signed?: boolean;
}) {
  const {
    city: { currency },
    fx,
  } = scenario;
  const values = Array.isArray(amount) ? amount : [amount];
  return (
    <>
      {signed ? (
        <>
          {values.map((v, i) => (
            <Fragment key={i}>
              {i > 0 && ' a '}
              <span className={v < 0 ? 'negative' : 'positive'}>
                {v > 0 ? '+' : ''}
                {digits(v)}
              </span>
            </Fragment>
          ))}{' '}
          {unit(currency)}
        </>
      ) : (
        range(values, currency)
      )}
      {fx !== 1 && (
        <small>
          ≈{' '}
          {range(
            values.map((v) => v / fx),
            'EUR',
          )}
        </small>
      )}
    </>
  );
}

function HomeCost({
  scenario,
  index,
  limit,
}: {
  scenario: Forecast;
  index: 0 | 1;
  limit?: boolean;
}) {
  const { city, homes } = scenario;
  const { bills, total, rest } = homes[index]!;
  const kind = index ? 'T2' : 'T1';
  const caption = rest
    ? limit
      ? 'Sobra mensal no teto'
      : 'Sobra mensal'
    : 'Líquido necessário / mês';
  return (
    <section className="costHome" aria-label={kind}>
      <header>
        <h4>{kind}</h4>
        <span>{index ? 'Dois quartos' : 'Um quarto'}</span>
      </header>
      <div className="costHeadline">
        <span>{caption}</span>
        <strong>
          <Money amount={rest ?? total} scenario={scenario} signed={!!rest} />
        </strong>
      </div>
      <dl className="costSubtotal">
        <Bill label="Renda">{price(bills[0]!, city.currency)}</Bill>
        <Bill label="Total com renda">
          <Money amount={total} scenario={scenario} />
        </Bill>
      </dl>
      <Fold name={'bills' + index} title={'Despesas do ' + kind}>
        <dl className="costBreak">
          {bills.map((v, i) => (
            <Bill key={i} label={labels[i] ?? city.levy}>
              {price(v, city.currency)}
            </Bill>
          ))}
        </dl>
      </Fold>
    </section>
  );
}

function CityBudget({ plan, code }: { plan: Plan; code: string }) {
  const scenario = forecast(plan, code);
  const { city, fx, pay, homes } = scenario;
  const delta = homes[1]!.total - homes[0]!.total;
  const qualifier = plan.limit ? ' · só o teto' : '';
  return (
    <div className="costPanel">
      <p className="costNote">
        {plan.note ||
          'O anúncio não indica a remuneração. A poupança depende do valor que vier a ser acordado.'}
      </p>
      {pay && (
        <dl className="costIncome">
          <Bill label={'Bruto / mês' + qualifier}>
            <Money amount={pay.gross} scenario={scenario} />
          </Bill>
          <Bill label={'Líquido estimado' + qualifier}>
            <Money amount={pay.net} scenario={scenario} />
          </Bill>
        </dl>
      )}
      <div className="costHomes">
        <HomeCost scenario={scenario} index={0} limit={plan.limit} />
        <HomeCost scenario={scenario} index={1} limit={plan.limit} />
      </div>
      <p className="costDelta">
        O T2 custa mais <strong>{price(delta, city.currency)}</strong> por mês
        {fx !== 1 && ' (≈ ' + price(delta / fx, 'EUR') + ')'}.
      </p>
      <p className="costFine">
        {pay
          ? 'Sobra = líquido estimado − despesas. Um valor negativo indica défice. '
          : 'O líquido necessário cobre as despesas, sem margem para poupar. '}
        {code === 'ruh'
          ? 'Sem carro. O cenário separa renda e serviços e assume o seguro de saúde pago pela empresa.'
          : 'Sem carro. No cenário, a renda cobre apenas o imóvel. Serviços e seguro são separados. Se estiverem incluídos, desconta essas rubricas.'}
      </p>
      <Fold name="arrival" title="Entrada e mudança">
        <div className="costNotes">
          <Arrival name={code} city={city} />
        </div>
      </Fold>
      <Fold name="basis" title="Cálculo e fontes">
        <div className="costNotes">
          <Evidence plan={plan} scenario={scenario} />
        </div>
      </Fold>
    </div>
  );
}

export function Budget({ plan }: { plan: Plan }) {
  const [city, setCity] = useState(plan.cities[0]);
  const many = plan.cities.length > 1;
  const tag = many
    ? plan.cities.length + ' cidades'
    : city
      ? cityById(city).name
      : 'Cidade por confirmar';
  return (
    <section className="living" aria-label="Orçamento mensal">
      <Fold name="main" title="Custo de vida e poupança" tag={tag}>
        {city ? (
          <>
            <div className="costProfile">
              {many && (
                <label className="chooseCity">
                  Cidade
                  <select
                    aria-label="Cidade do orçamento"
                    value={city}
                    onChange={(event) => {
                      const code = event.currentTarget.value;
                      if (!plan.cities.includes(code)) return;
                      setCity(code);
                      const live = document.getElementById('live');
                      if (live)
                        live.textContent = 'Orçamento atualizado para ' + cityById(code).name + '.';
                    }}
                  >
                    {plan.cities.map((id) => (
                      <option key={id} value={id}>
                        {cityById(id).name}
                      </option>
                    ))}
                  </select>
                  <Chevron />
                </label>
              )}
              <span>Cenário mensal · 1 adulto solteiro · Apartamento inteiro · 100% da renda</span>
            </div>
            <CityBudget key={city} plan={plan} code={city} />
          </>
        ) : (
          <p className="costNote">{plan.note}</p>
        )}
      </Fold>
    </section>
  );
}
