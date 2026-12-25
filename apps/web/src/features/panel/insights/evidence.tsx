import { type Forecast, type Plan, price, range, citations } from './forecast';
import type { City } from './markets';
import { Bill } from './fold';

export function Arrival({ name, city: c }: { name: string; city: City }) {
  const costs = (values: number[]) => values.map((v) => price(v, c.currency)).join(' / ');
  if (name === 'ruh')
    return (
      <>
        <p>
          Se o senhorio exigir adiantamento, o dinheiro necessário à entrada depende do calendário
          do contrato. Exemplos para T1 / T2, sem somar estes montantes às despesas mensais.
        </p>
        <dl className="costBreak">
          <Bill label="Seis meses">{costs(c.rents.map((r) => r * 6))}</Bill>
          <Bill label="Um ano">{costs(c.rents.map((r) => r * 12))}</Bill>
        </dl>
        <p>
          Caução, comissões, viagem, mudança e mobília ficam à parte. Confirma o visto, o local do
          escritório e o trajeto de transportes públicos. Antes de viajar para a entrevista final,
          esclarece se a empresa aceita realizá-la à distância ou cobre a viagem.
        </p>
      </>
    );
  const first = costs(c.rents);
  const dubai = name === 'du',
    uk = name === 'lon';
  const bond = costs(c.rents.map((r) => (dubai ? r * 12 * 0.05 : uk ? (r * 12 * 5) / 52 : r)));
  const assumption = dubai ? '5% da renda anual, sem mobília' : uk ? 'cinco semanas' : 'uma renda';
  let extra = '';
  if (dubai)
    extra =
      'Prevê ainda a caução da DEWA de 2 000 AED para apartamentos. A taxa municipal já está no orçamento e não volta a entrar na água e luz.';
  if (name === 'ad')
    extra =
      'As médias anuais de T1 variam entre zonas. Por exemplo, 58 301 AED em Khalifa City e 76 230 AED em Al Reem Island. Confirma o acesso ao escritório.';
  if (c.links.includes('nllease'))
    extra =
      'Nos contratos a partir de julho de 2023, a caução pode chegar a duas rendas base. Este cenário reserva uma.';
  if (c.links.includes('ptdeposit'))
    extra =
      'Em Portugal podem ser acordadas até duas rendas de caução e, por escrito, até duas de adiantamento. O exemplo reserva uma de cada.';
  if (name === 'sg')
    extra =
      'A caução pode chegar a dois meses no exemplo da Singapore Global Network. O Employment Pass depende, entre outros fatores, da idade e do setor. Confirma o apoio da empresa e o imposto de selo do contrato de arrendamento.';
  return (
    <>
      <p>
        Exemplo de entrada para T1 / T2. Os montantes dependem do contrato e ficam fora da soma
        mensal.
      </p>
      <dl className="costBreak">
        <Bill label={'Caução · ' + assumption}>{bond}</Bill>
        <Bill label="Primeiro mês adiantado">{first}</Bill>
      </dl>
      <p>
        A caução pode ser devolvida. A primeira renda já cobre o primeiro mês. Confirma os
        adiantamentos pedidos, sobretudo se o pagamento for trimestral ou anual.
      </p>
      {extra && <p>{extra}</p>}
      <p>
        Fora do orçamento ficam viagem, mudança, mobília, instalação, comissões e eventuais custos
        de visto. Sem cotação ou apoio confirmado da empresa.
      </p>
    </>
  );
}

function Exchange({ scenario }: { scenario: Forecast }) {
  const {
    fx,
    city: { currency },
  } = scenario;
  const rate = fx.toLocaleString('pt-PT', {
    minimumFractionDigits: 4,
    maximumFractionDigits: currency === 'SAR' ? 6 : 5,
  });
  const cross = {
    SAR: '3,75 SAR por dólar',
    AED: '3,6725 AED por dólar',
    QAR: '3,64 QAR por dólar',
  };
  const pair = Object.hasOwn(cross, currency) ? cross[currency as keyof typeof cross] : null;
  return (
    <p>
      Câmbio de 21/12/2026 · 1 € ≈ {rate} {currency}
      {pair && '. Taxa cruzada com 1,0707 USD por euro e ' + pair}. Sem comissões. O boletim do BCE
      é atualizado diariamente.
    </p>
  );
}

function Taxes({ scenario }: { scenario: Forecast }) {
  const {
    city: { currency },
    pay,
  } = scenario;
  if (!pay) return null;
  const [regime, formula, , names] = pay.info;
  return (
    <>
      <h4>{regime}</h4>
      <p>
        Trabalho por conta de outrem, residência fiscal local o ano inteiro, sem dependentes ou
        outros rendimentos. O cenário trata a faixa como bruta, exclui bónus e ações e reparte o
        resultado anual por 12.
      </p>
      <p>{formula}</p>
      <dl className="costBreak">
        <Bill label="Bruto anual usado">{range(pay.annual, currency)}</Bill>
        {names.map((name, i) => (
          <Bill key={name} label={name + ' / ano'}>
            {range(
              pay.tax.map((d) => d[i]!),
              currency,
            )}
          </Bill>
        ))}
      </dl>
      <p>
        O valor mensal é uma média e pode diferir de cada recibo. A poupança usa o líquido antes do
        arredondamento.
      </p>
    </>
  );
}

export function Evidence({ plan, scenario }: { plan: Plan; scenario: Forecast }) {
  const { city, pay, fx } = scenario;
  const sources = new Set([
    ...city.links,
    ...(plan.refs ?? []),
    ...(pay?.info[2].split(' ') ?? []),
  ]);
  if (fx !== 1) sources.add(city.currency === 'SAR' ? 'ecbUSD' : 'eur');
  return (
    <>
      <p>{city.method}</p>
      <p>
        {city.currency === 'SAR'
          ? 'Reservámos 3 450 SAR por mês fora da renda, perto da referência de 3 449 SAR da Expatica para uma pessoa. O passe de 30 dias da RCRC custa 140 SAR. As restantes rubricas são hipóteses de orçamento, incluindo 100 SAR para cuidados não cobertos pelo seguro da empresa. Sem carro ou táxis regulares.'
          : 'A renda é uma referência de mercado. Usámos os preços colaborativos do Numbeo para balizar transportes ou serviços. Os outros valores são hipóteses de orçamento para uma pessoa. Alimentação inclui compras e algumas refeições fora. Saúde inclui a parte do seguro a teu cargo, quando aplicável. Extras cobrem artigos domésticos, lazer e imprevistos.'}
      </p>
      <Taxes scenario={scenario} />
      {fx !== 1 && <Exchange scenario={scenario} />}
      <h4>Fontes consultadas a 22/12/2026</h4>
      <div className="costLinks">
        {[...sources].map((key) => {
          const [label, url] = citations[key]!;
          return (
            <a
              key={key}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              referrerPolicy="no-referrer"
            >
              {label}
              <span aria-hidden="true"> ↗</span>
            </a>
          );
        })}
      </div>
    </>
  );
}
