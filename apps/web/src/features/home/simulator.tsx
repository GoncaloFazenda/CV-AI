'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import {
  Info,
  MapPin,
  ArrowUpRight,
  ArrowLeftRight,
  ChevronRight,
  MapPinned,
  ReceiptText,
} from 'lucide-react';
import { Flyout, Button, Segmented, Surface } from '@cv-ai/ui';
import cities from '../panel/data/portugal.json';
import sources from '../panel/data/livingSources.json';
import { monthlyCosts } from '../panel/costs';
import lisbon from './art/lisboa.webp';
import porto from './art/porto.webp';
import coimbra from './art/coimbra.webp';
import { frameControls, useGuidedScene } from './use-guided-scene';
import { citiesTour, type Visit } from './timing';
import { Scene } from './scene';
import styles from './simulator.module.css';

const places = [
  { value: 'lis', label: cities.lis.name, image: lisbon, source: sources.nlis[1] },
  { value: 'por', label: cities.por.name, image: porto, source: sources.npor[1] },
  { value: 'coi', label: cities.coi.name, image: coimbra, source: sources.ncoi[1] },
] as const;
const types = [
  { value: 'T1', label: 'T1' },
  { value: 'T2', label: 'T2' },
] as const;
const labels = [
  'Renda',
  'Alimentação',
  'Transportes',
  'Água e energia',
  'Comunicações',
  'Saúde',
  'Casa, lazer e extras',
];
const euros = new Intl.NumberFormat('pt-PT', { useGrouping: 'always', maximumFractionDigits: 0 });
function money(value: number) {
  return euros.format(value) + ' €';
}
function sliderLimit(income: number) {
  return Math.min(99_999, Math.max(6000, Math.ceil(income / 1000) * 1000));
}

// Keep the scale fixed during a drag. A typed amount can extend it.
function Income({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const [edit, setEdit] = useState<{ start: number; text: string } | null>(null);
  const [max, setMax] = useState(() => sliderLimit(value));
  const invalid = edit !== null && !/^\d{0,5}$/.test(edit.text);
  function update(raw: string) {
    const text = raw.replace(/\s/g, '').replace(/€$/, '');
    setEdit({ start: edit?.start ?? value, text });
    if (!/^\d{1,5}$/.test(text)) return;
    const amount = Number(text);
    setMax(sliderLimit(amount));
    onChange(amount);
  }
  return (
    <div className={styles.income}>
      <div className={styles.incomeRow}>
        <label htmlFor="liquido">Salário líquido mensal</label>
        <div className={styles.amount}>
          <input
            id="liquido"
            aria-label="Salário líquido mensal em euros"
            autoComplete="off"
            inputMode="numeric"
            enterKeyHint="done"
            value={edit?.text ?? euros.format(value)}
            aria-invalid={invalid}
            aria-describedby={invalid ? 'salario-erro' : undefined}
            onFocus={(event) => event.currentTarget.select()}
            onChange={(event) => update(event.currentTarget.value)}
            onBlur={() => setEdit(null)}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && edit !== null) {
                onChange(edit.start);
                setMax(sliderLimit(edit.start));
              }
              if (event.key === 'Escape' || (event.key === 'Enter' && !invalid))
                event.currentTarget.blur();
            }}
          />
          <span aria-hidden>€</span>
        </div>
      </div>
      {invalid && (
        <p id="salario-erro" role="alert">
          Usa euros inteiros entre 0 e 99 999. Mantivemos o último valor válido.
        </p>
      )}
      <input
        type="range"
        min={0}
        max={max}
        step="1"
        value={value}
        id="salario-mensal"
        aria-label="Salário líquido mensal"
        aria-valuetext={money(value)}
        className={styles.range}
        style={{ '--value': (value / max) * 100 + '%' } as CSSProperties}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
      />
    </div>
  );
}

type CityCode = keyof typeof cities;
type Apartment = (typeof types)[number]['value'];

function Balances({
  income,
  apartment,
  openCity,
}: {
  income: number;
  apartment: Apartment;
  openCity: (location: CityCode) => void;
}) {
  const rows = places.map(({ value, label }) => ({
    id: value,
    label,
    net: income - monthlyCosts(cities[value], apartment === 'T1' ? 0 : 1).total,
  }));
  // A single zero and scale across the three rows, including mixed
  // surpluses and shortfalls. No bar is drawn for an exact balance.
  const min = Math.min(0, ...rows.map(({ net }) => net));
  const max = Math.max(0, ...rows.map(({ net }) => net));
  const fraction = (amount: number) => (amount * 100) / (max - min || 1) + '%';
  return (
    <div
      {...frameControls}
      className={styles.cities}
      role="group"
      aria-label={'Saldo mensal por cidade em ' + apartment}
      style={{ '--zero': fraction(-min) } as CSSProperties}
    >
      {rows.map(({ id, label, net }) => (
        <button key={id} type="button" onClick={() => openCity(id)} data-negative={net < 0}>
          <span>{label}</span>
          <span className={styles.track} aria-hidden>
            <i style={{ left: fraction(Math.min(0, net) - min), width: fraction(Math.abs(net)) }} />
          </span>
          <strong>
            {net > 0 ? '+' : net < 0 ? '−' : ''}
            {money(Math.abs(net))}
          </strong>
          <ChevronRight size={15} aria-hidden />
          <span className="ui-sr-only">Ver despesas de {label}</span>
        </button>
      ))}
    </div>
  );
}

// Keep the heading, selector and salary controls on the same baseline
// as both the city and the size of the apartment change.
function BudgetIntro({ apartment, step }: { apartment: Apartment; step: Visit }) {
  const size = apartment === 'T1' ? 0 : 1;
  const lisbon = monthlyCosts(cities.lis, size).total;
  function difference(id: 'por' | 'coi') {
    const city = cities[id];
    const name = city.name;
    const delta = monthlyCosts(city, size).total - lisbon;
    if (!delta) return <>Os custos estimados em {name} são iguais aos de Lisboa.</>;
    return (
      <>
        {id === 'por' ? 'No Porto' : 'Em Coimbra'}, gastarias {delta < 0 ? 'menos' : 'mais'}{' '}
        {money(Math.abs(delta))} por mês do que em Lisboa.
        <span> Contam a renda de um {apartment} e as despesas de uma pessoa.</span>
      </>
    );
  }
  const descriptions = [
    <>
      Com o mesmo salário, quanto te sobrava ao fim do mês?
      <span> Compara a renda e as despesas de uma pessoa em três cidades.</span>
    </>,
    difference('por'),
    difference('coi'),
    <>
      Escolhe uma cidade para rever as despesas.
      <span> Ajusta o salário ou a tipologia da casa para comparar os três saldos.</span>
    </>,
  ];
  return (
    <>
      <h2 id="budget-title" className={styles.captions}>
        <span aria-hidden={step === 3}>
          E se mudasses
          <br /> de <em>cidade?</em>
        </span>
        <span aria-hidden={step !== 3}>
          Um salário,
          <br /> <em>três saldos.</em>
        </span>
      </h2>
      <div className={styles.captions}>
        {descriptions.map((body, i) => (
          <p key={i} aria-hidden={i !== step}>
            {body}
          </p>
        ))}
      </div>
    </>
  );
}

// The second and third photos start behind a horizontal mask. Native
// lazy loading alone can wait until the user is already crossing it.
function Panorama({ location }: { location: CityCode }) {
  const scene = useRef<HTMLDivElement>(null);
  const [approaching, setApproaching] = useState(false);
  useEffect(() => {
    const target = scene.current?.closest('[data-home-scene]');
    const port = target?.closest('.site-scroll');
    if (!target || !port || !('IntersectionObserver' in window)) return;
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        setApproaching(true);
      },
      { root: port, rootMargin: 2 * port.clientHeight + 'px 0px' },
    );
    near.observe(target);
    return () => near.disconnect();
  }, []);
  return (
    <div
      ref={scene}
      className={styles.panorama}
      style={{ '--skyline': places.findIndex((p) => p.value === location) } as CSSProperties}
      aria-hidden="true"
    >
      {places.map((p, i) => (
        <div
          className={styles.postcard}
          key={p.value}
          style={{ '--city-index': i } as CSSProperties}
        >
          <Image
            loading={approaching ? 'eager' : 'lazy'}
            unoptimized
            src={p.image}
            alt=""
            data-current={p.value === location}
          />
        </div>
      ))}
    </div>
  );
}

export function Simulator() {
  const { section, scene, step, viaControl, go } = useGuidedScene(citiesTour, 0);
  const [reference, setReference] = useState<CityCode>('coi');
  const comparing = step === 3;
  // A manual comparison returns to the chosen city. Scrolling reaches
  // the comparison from Coimbra, even after an earlier manual visit.
  const location = comparing ? (viaControl ? reference : 'coi') : places[step].value;
  const toggle = useRef<HTMLButtonElement>(null);
  function openCity(value: CityCode) {
    go(value === 'lis' ? 0 : value === 'por' ? 1 : 2);
  }
  function switchReport() {
    if (comparing) openCity(location);
    else {
      setReference(location);
      go(3);
    }
  }
  const [apartment, choose] = useState<Apartment>('T1');
  const [income, change] = useState(2600);
  const city = cities[location];
  const { bills, total } = monthlyCosts(city, apartment === 'T1' ? 0 : 1);
  const rent = bills[0]!;
  const net = income - total;
  const scale = Math.max(income, total);
  const source = places.find((p) => p.value === location)?.source;

  return (
    <Scene name="simulador" title="budget-title" ref={section} frameRef={scene}>
      <div className={styles.simulator} data-comparing={comparing}>
        <Panorama location={location} />
        <div className={styles.inner}>
          <div data-narration="" className={styles.copy}>
            <BudgetIntro step={step} apartment={apartment} />
            <Segmented
              label="Cidade"
              value={location}
              onChange={openCity}
              options={places}
              className={styles.places}
            />
          </div>
          <Surface level="reading" className={styles.budget}>
            <div className={styles.heading}>
              <h3>
                {comparing ? <MapPinned size={20} aria-hidden /> : <MapPin size={20} aria-hidden />}
                {comparing ? 'Saldo mensal' : city.name}
              </h3>
              <Segmented
                options={types}
                label="Tipologia"
                value={apartment}
                onChange={choose}
                className={styles.sizes}
              />
            </div>
            <Income value={income} onChange={change} />
            <div id="resultados-simulacao" className={styles.results}>
              <div className={styles.detail} inert={comparing} aria-hidden={comparing}>
                <div className={styles.chart} aria-hidden>
                  <span style={{ width: (rent / scale) * 100 + '%' }} />
                  <span style={{ width: ((total - rent) / scale) * 100 + '%' }} />
                  <span style={{ width: (Math.max(0, net) / scale) * 100 + '%' }} />
                  {net < 0 && <i style={{ left: (income / scale) * 100 + '%' }} />}
                </div>
                <dl className={styles.costs}>
                  <div>
                    <dt>Renda de um {apartment}</dt>
                    <dd>{money(rent)}</dd>
                  </div>
                  <div>
                    <dt>Outras despesas</dt>
                    <dd>{money(total - rent)}</dd>
                  </div>
                </dl>
                <output
                  htmlFor="liquido salario-mensal"
                  className={styles.balance}
                  data-negative={net < 0}
                >
                  <span>
                    {net < 0
                      ? 'Faltariam por mês'
                      : net === 0
                        ? 'Saldo mensal'
                        : 'Sobrariam por mês'}
                  </span>
                  <strong>{money(Math.abs(net))}</strong>
                </output>
              </div>
              <div className={styles.comparison} inert={!comparing} aria-hidden={!comparing}>
                <Balances
                  income={income}
                  apartment={apartment}
                  openCity={(value) => {
                    openCity(value);
                    toggle.current?.focus({ preventScroll: true });
                  }}
                />
              </div>
            </div>
            <div className={styles.extra}>
              <Flyout
                dismissOnScroll
                label="Detalhes da estimativa"
                side="top"
                align="start"
                className={styles.method}
                trigger={
                  <Button tone="quiet" className={styles.how}>
                    <Info size={15} /> Como calculámos
                  </Button>
                }
              >
                <h3>
                  {city.name} · {apartment}
                </h3>
                <p>
                  Exemplo mensal para uma pessoa. A renda corresponde à casa inteira. Exclui caução
                  e despesas de mudança.
                </p>
                <dl>
                  {bills.map((value, i) => (
                    <div key={labels[i]}>
                      <dt>{labels[i]}</dt>
                      <dd>{money(value)}</dd>
                    </div>
                  ))}
                  <div>
                    <dt>Total</dt>
                    <dd>{money(total)}</dd>
                  </div>
                </dl>
                <p>
                  Medianas de renda pedida por concelho em 19/12/2026. As outras despesas são
                  hipóteses da demo.
                </p>
                <a href={sources.pt[1]} target="_blank" rel="noreferrer">
                  DupliCasa · Rendas <ArrowUpRight size={14} />
                </a>
                <a href={source} target="_blank" rel="noreferrer">
                  Numbeo · Preços locais <ArrowUpRight size={14} />
                </a>
              </Flyout>
              <Button
                ref={toggle}
                className={styles.compare}
                tone="quiet"
                aria-label={comparing ? 'Ver despesas de ' + city.name : 'Comparar cidades'}
                aria-controls="resultados-simulacao"
                onClick={switchReport}
              >
                {comparing ? (
                  <ReceiptText size={16} aria-hidden />
                ) : (
                  <ArrowLeftRight size={16} aria-hidden />
                )}
                {comparing ? 'Despesas' : 'Comparar'}
              </Button>
            </div>
          </Surface>
        </div>
      </div>
    </Scene>
  );
}
