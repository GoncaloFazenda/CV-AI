import { monthlyCosts } from '../../apps/web/src/features/panel/costs';
import cities from '../../apps/web/src/features/panel/data/portugal.json';

test.each([
  [cities.lis, 2190, 2585],
  [cities.por, 1875, 2055],
  [cities.coi, 1380, 1648],
] as const)('orçamento mensal para uma pessoa em %o', (city, t1, t2) => {
  const small = monthlyCosts(city, 0);
  const large = monthlyCosts(city, 1);
  expect([small.total, large.total]).toEqual([t1, t2]);
  expect([small.bills[0], large.bills[0]]).toEqual(city.rents);
  expect([small.bills[3], large.bills[3]]).toEqual(city.spending.slice(2, 4));
});

test('arredonda cada parcela uma vez, incluindo a taxa da renda ou a taxa fixa', () => {
  const city = {
    rents: [1099.8, 1500],
    spending: [100, 50.6, 70, 90, 45, 50, 90],
    levy: 'local',
    rate: 0.05,
  };
  expect(monthlyCosts(city, 0)).toEqual({
    bills: [1100, 100, 51, 70, 45, 50, 90, 55],
    total: 1561,
  });
  expect(monthlyCosts({ ...city, fixedLevy: 19.2 }, 1).bills.at(-1)).toBe(19);
  expect(monthlyCosts({ ...city, fixedLevy: 0 }, 1).bills.at(-1)).toBe(0);
});

test('evita um saldo enganador quando falta uma parcela', () => {
  const incomplete = { rents: [1250], spending: [270, 30, 110, 140, 45, 45, 130] };
  expect(() => monthlyCosts(incomplete, 1)).toThrow('Orçamento incompleto');
  expect(() => monthlyCosts({ ...incomplete, levy: 'local' }, 0)).toThrow('Orçamento incompleto');
  expect(() => monthlyCosts({ ...incomplete, spending: [] }, 0)).toThrow('Orçamento incompleto');
});
