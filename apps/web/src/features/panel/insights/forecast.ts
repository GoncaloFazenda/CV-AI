import { monthlyCosts } from '../costs';
import sources from '../data/livingSources.json';
import plans from '../data/livingPlans.json';
import { livingFx, livingCities, type City, type Currency } from './markets';

export interface Plan {
  cities: string[];
  tax?: string;
  note?: string;
  limit?: boolean;
  annual?: number[];
  refs?: string[];
}
export const livingPlans: Readonly<Record<string, Plan>> = plans;
export const citations: Readonly<Record<string, string[]>> = sources;

// Funções delimitadas aos intervalos de salários indicados neste lote.
export function deductions(code: string, gross: number): number[] {
  if (code === 'pt' && gross >= 16800 && gross <= 57225) {
    const social = gross * 0.11,
      base = gross - Math.max(social, 4587.09);
    // Art. 68.º, n.º 2. Taxa média do último escalão completo (B)
    // mais a taxa marginal (A) no excedente.
    const bands: [number, number, number][] = [
      [46566, 0.26103, 0.446],
      [43090, 0.24732, 0.431],
      [29397, 0.20136, 0.346],
      [23089, 0.17277, 0.306],
      [17838, 0.15416, 0.236],
      [12587, 0.13212, 0.207],
      [8342, 0.122, 0.152],
      [0, 0, 0.122],
    ];
    const [limit, mean, rate] = bands.find(([floor]) => base >= floor)!;
    return [limit * mean + (base - limit) * rate, social];
  }
  if (code === 'nl' && gross >= 51000 && gross <= 84000) {
    const tax =
      38883 * 0.3575 +
      (Math.min(gross, 78426) - 38883) * 0.3756 +
      Math.max(0, gross - 78426) * 0.495;
    const general = Math.max(0, 3115 - 0.06398 * (gross - 29736));
    const work = 5685 - 0.0651 * (gross - 45592);
    return [tax - general - work];
  }
  if (code === 'uk' && gross > 50270 && gross <= 100000) {
    return [37700 * 0.2 + (gross - 50270) * 0.4, 37700 * 0.08 + (gross - 50270) * 0.02];
  }
  if (code === 'sa' && gross >= 180000 && gross <= 264000) return [0, 0];
  throw Error('Salário fora do intervalo validado.');
}
const taxInfo = {
  sa: [
    'Arábia Saudita · 2026',
    'Sem imposto pessoal local sobre o salário. Para um trabalhador português sem nacionalidade saudita ou de outro país do Golfo, a contribuição de 2% pelos riscos profissionais é paga pela empresa. O cenário não desconta contribuições do trabalhador nem soma os subsídios uma segunda vez.',
    'misa gosiSA pwcSA',
    ['Imposto local sobre salário', 'GOSI do trabalhador'],
  ],
  pt: [
    'Portugal continental · 2026',
    'IRS anual sobre o bruto menos o maior valor entre 4 587,09 € e as contribuições de 11%. Aplicam-se os escalões do artigo 68.º, antes de deduções à coleta. Sem IRS Jovem, benefícios ou descontos personalizados.',
    'irs ded ias ss',
    ['IRS', 'Segurança Social'],
  ],
  nl: [
    'Países Baixos · 2026',
    'Box 1 antes da idade AOW, incluindo contribuições nacionais e os créditos geral e de trabalho. Sem regime de expatriados, pensão da empresa ou subsídio de férias adicional. O seguro básico entra nas despesas.',
    'box kort werk',
    ['Imposto e contribuições após créditos'],
  ],
  uk: [
    'Inglaterra · 2026/27',
    'Isenção pessoal de 12 570 £, escalões de 20% e 40% e National Insurance de categoria A a 8% e 2%. Limiares anuais aproximados. Não inclui pensão profissional ou empréstimo estudantil.',
    'paye ni',
    ['Income Tax', 'National Insurance'],
  ],
} as const;
export const labels = [
  'Renda',
  'Alimentação',
  'Transportes públicos',
  'Água, energia e climatização',
  'Internet e telemóvel',
  'Saúde e seguro',
  'Casa, lazer e extras',
];
export function cityById(key: string): City {
  const city = livingCities[key];
  if (!city || !Object.hasOwn(livingCities, key)) throw new Error('Cidade sem orçamento.');
  return city;
}

function monthlyPay(plan: Plan) {
  const annual = plan.annual;
  const code = plan.tax;
  if (!annual?.length || !code || !Object.hasOwn(taxInfo, code)) return null;
  const info = taxInfo[code as keyof typeof taxInfo];
  const tax = annual.map((gross) => deductions(code, gross));
  const gross = annual.map((v) => v / 12);
  const net = annual.map((v, i) => (v - tax[i]!.reduce((sum, d) => sum + d, 0)) / 12);
  return { annual, info, tax, gross, net };
}

// Use the unrounded take-home pay for both scenarios. Income is optional.
// Never rank or filter vacancies by savings or assume a missing pay period.
export function forecast(plan: Plan, key: string) {
  const city = cityById(key);
  const pay = monthlyPay(plan);
  const homes = ([0, 1] as const).map((index) => {
    const { bills, total } = monthlyCosts(city, index);
    return { bills, total, rest: pay?.net.map((value) => value - total) };
  });
  return { city, fx: livingFx[city.currency], homes, pay };
}

export type Forecast = ReturnType<typeof forecast>;
export const digits = (v: number) => fmt.format(Math.round(v)).replace('-', '−');
const fmt = new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 0, useGrouping: 'always' });
export function unit(code: Currency) {
  return code === 'EUR' ? '€' : code === 'GBP' ? '£' : code;
}
export function range(values: number[], code: Currency) {
  return values.map(digits).join(' a ') + ' ' + unit(code);
}
export function price(value: number, code: Currency) {
  return fmt.format(Math.round(value)) + ' ' + unit(code);
}
