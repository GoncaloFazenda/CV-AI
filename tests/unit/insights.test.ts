import {
  deductions,
  forecast,
  livingPlans,
  citations,
} from '../../apps/web/src/features/panel/insights/forecast';
import { createReader, type ReportState } from '../../apps/web/src/features/panel/insights/reader';
import * as report from '../../apps/web/src/features/panel/insights/report';

test('cada cenário usa a renda inteira, as duas tipologias e as fontes da edição', () => {
  const plans = Object.entries(livingPlans);
  expect(plans).toHaveLength(56);
  expect(plans.filter(([, p]) => p.cities.length)).toHaveLength(53);
  expect(plans.filter(([, p]) => p.annual)).toHaveLength(10);
  const cities = new Set<string>();
  for (const [id, p] of plans) {
    expect(report.getReport(id).evaluation).toBeDefined();
    if (p.cities.length === 0) expect(p.note).toBeTruthy();
    for (const name of p.cities) {
      cities.add(name);
      const { city, pay, homes, fx } = forecast(p, name);
      expect(fx).toBeGreaterThan(0);
      expect(!!pay).toBe(!!p.annual && !!p.tax);
      for (const key of [...city.links, ...(p.refs ?? []), ...(pay?.info[2].split(' ') ?? [])]) {
        const citation = citations[key];
        expect(citation?.[0]).toBeTruthy();
        expect(citation?.[1]).toMatch(/^https?:\/\//);
      }
      expect(homes).toHaveLength(2);
      homes.forEach(({ bills, total, rest }, index) => {
        expect(bills[0]).toBe(Math.round(city.rents[index]!));
        expect(total).toBe(bills.reduce((a, b) => a + b, 0));
        expect(rest).toEqual(pay?.net.map((n) => n - total));
      });
      expect(homes[1]!.total).toBeGreaterThan(homes[0]!.total);
    }
  }
  expect(cities.size).toBeGreaterThan(10);
});

test('a taxa horária, o teto variável e os dados em falta não geram um líquido fictício', () => {
  for (const id of ['itrtech-4483490160', 'clearwatt-product-3']) {
    const plan = livingPlans[id]!;
    expect(forecast(plan, plan.cities[0]!).pay).toBeNull();
  }
  expect(forecast({ cities: ['por'], annual: [48000] }, 'por').pay).toBeNull();
  expect(forecast({ cities: ['por'], tax: 'sem-base', annual: [48000] }, 'por').pay).toBeNull();
  expect(() => deductions('uk', 50270)).toThrow('fora do intervalo');
  expect(() => deductions('nl', 84001)).toThrow('fora do intervalo');
  expect(() => deductions('sa', 179999)).toThrow('fora do intervalo');
  expect(() => deductions('pt', 65000)).toThrow('fora do intervalo');
  expect(report.getReport('toString')).toEqual({ plan: undefined, evaluation: undefined });
});

test('o leitor partilha um pedido e mostra apenas a última vaga aberta', async () => {
  let finish!: (view: typeof report) => void;
  const wait = new Promise<typeof report>((resolve) => {
    finish = resolve;
  });
  const load = jest.fn(() => wait);
  const reader = createReader(load);
  const events: ReportState[] = [];
  const leave = reader.subscribe((state) => events.push(state));
  expect(events).toHaveLength(1);
  expect(load).not.toHaveBeenCalled();
  reader.warm();
  reader.show({ id: 'anterior' });
  reader.show({ id: 'atual' });
  finish(report);
  await wait;
  expect(load).toHaveBeenCalledTimes(1);
  expect(events.map((s) => s.status)).toEqual(['idle', 'loading', 'loading', 'ready']);
  expect(events.at(-1)).toMatchObject({ status: 'ready', offer: { id: 'atual' }, revision: 2 });
  reader.show({ id: 'atual' }, true);
  expect(events).toHaveLength(4);
  reader.show({ id: 'outra' });
  expect(events.at(-1)).toMatchObject({ status: 'ready', offer: { id: 'outra' }, revision: 3 });
  leave();
  reader.show({ id: 'já fora da página' });
  expect(events).toHaveLength(5);
  expect(load).toHaveBeenCalledTimes(1);
});

test('uma falha de ligação permite repetir a leitura do relatório', async () => {
  let attempts = 0;
  const reader = createReader(() =>
    ++attempts === 1 ? Promise.reject(new Error('offline')) : Promise.resolve(report),
  );
  const events: ReportState[] = [];
  reader.subscribe((s) => events.push(s));
  reader.show({ id: 'atual' });
  await Promise.resolve();
  expect(events.at(-1)).toMatchObject({ status: 'unavailable' });
  reader.show({ id: 'atual' });
  await Promise.resolve();
  expect(events.at(-1)).toMatchObject({ status: 'ready', offer: { id: 'atual' } });
});
