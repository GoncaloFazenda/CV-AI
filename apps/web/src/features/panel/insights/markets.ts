import cities from '../data/portugal.json';

export type Currency = keyof typeof livingFx;
type LocalCharge = { levy?: string; fixedLevy?: number; rate?: number };
export type City = LocalCharge & {
  name: string;
  rents: number[];
  spending: number[];
  currency: Currency;
  method: string;
  links: string[];
};

// Orçamentos da edição de 22/12/2026. A renda corresponde à casa inteira.
// As restantes rubricas são hipóteses em moeda local, para um adulto.
export const livingFx = {
  EUR: 1,
  GBP: 0.83743,
  SGD: 1.3934,
  CHF: 0.9277,
  AED: 1.0707 * 3.6725,
  QAR: 1.0707 * 3.64,
  SAR: 1.0707 * 3.75,
};
const livingMarkets = {
  pt: [
    'Medianas pedidas por concelho para T1 e T2 em 19/12/2026, segundo a DupliCasa. A amostra de casas completas não isola só apartamentos.',
    'pt ptdeposit',
  ],
  nl: [
    'OpenSein, 06/12/2026. Média pedida por casa completa com duas ou três divisões, contando a sala. Usamos essa aproximação para um ou dois quartos.',
    'nl health nllease',
  ],
  area: [
    'Idealista, novembro de 2026. Sem série por tipologia confirmada. Simulação com 55 m² para T1 e 75 m² para T2 ao mesmo preço por m².',
    '',
  ],
  uae: [
    'A renda anual é repartida por 12 para comparação. Confirma a calendarização real dos pagamentos e se a climatização é faturada pelo edifício.',
    'ins aed',
  ],
};
// Cada cenário usa uma só pessoa. Alimentação, passe, serviços T1/T2,
// internet + telemóvel, reserva de saúde e despesas pessoais.
function cityBudget(
  name: string,
  rents: number[],
  spending: number[],
  market: keyof typeof livingMarkets | '',
  refs: string,
  comment = '',
  currency: Currency = 'EUR',
  extra: LocalCharge = {},
): City {
  const [basis, links] = market ? livingMarkets[market] : ['', ''];
  return {
    name,
    rents,
    spending,
    currency,
    method: [basis, comment].filter(Boolean).join(' '),
    links: (links + ' ' + refs).trim().split(/\s+/),
    ...extra,
  };
}
export const livingCities: Readonly<Record<string, City>> = {
  ruh: cityBudget(
    'Riade',
    [33000 / 12, 53000 / 12],
    [1500, 140, 450, 450, 400, 100, 860],
    '',
    'ruhRent ruhEntry ruhCost rcrc sama',
    'Rendas pedidas em anúncios de apartamentos em Riade entre 5 de setembro e 5 de outubro de 2026 (Data by Kite via Ejari). Medianas anuais de 33 000 SAR no T1 e 53 000 SAR no T2, divididas por 12 para comparação. O contrato pode prever pagamentos antecipados.',
    'SAR',
  ),
  lis: cityBudget(
    cities.lis.name,
    cities.lis.rents,
    cities.lis.spending,
    'pt',
    'nlis',
    'Passe metropolitano de 40 € como referência. Confirma o percurso até ao escritório.',
  ),
  por: cityBudget(
    cities.por.name,
    cities.por.rents,
    cities.por.spending,
    'pt',
    'npor',
    'Cenário com passe de 40 €.',
  ),
  gai: cityBudget(
    'Vila Nova de Gaia',
    [1100, 1250],
    [280, 40, 125, 155, 45, 45, 140],
    'pt',
    'npor',
    'Renda de Gaia. Para as restantes despesas usa-se o cenário do Porto, incluindo passe de 40 €.',
  ),
  coi: cityBudget(
    cities.coi.name,
    cities.coi.rents,
    cities.coi.spending,
    'pt',
    'ncoi',
    'Cenário com passe urbano de 30 €.',
  ),
  bra: cityBudget(
    'Braga',
    [888, 950],
    [270, 20, 100, 115, 45, 45, 130],
    'pt',
    'nbra',
    'Passe de 20 € e serviços de cerca de 113 € para 85 m² como referências.',
  ),
  set: cityBudget(
    'Setúbal',
    [1100, 1250],
    [300, 40, 110, 130, 45, 45, 150],
    'pt',
    'nlis',
    'Renda de Setúbal. As restantes rubricas usam Lisboa como aproximação regional.',
  ),
  oei: cityBudget(
    'Porto Salvo',
    [1340, 1500],
    [300, 40, 110, 130, 45, 45, 150],
    'pt',
    'nlis',
    'Rendas do concelho de Oeiras, sem isolar Porto Salvo. Restantes rubricas pelo cenário de Lisboa.',
  ),
  rot: cityBudget(
    'Roterdão',
    [1609, 1854],
    [350, 105, 260, 320, 65, 157, 175],
    'nl',
    'nrot',
    'Serviços de um apartamento de 85 m² perto de 338 €. Seguro básico médio de 157 € em 2026, antes de franquias.',
  ),
  haa: cityBudget(
    'Haia',
    [1382, 2127],
    [350, 105, 195, 245, 60, 157, 175],
    'nl',
    'nhaa',
    'A referência de serviços é de cerca de 249 € para 85 m². Seguro básico médio de 157 € em 2026.',
  ),
  utr: cityBudget(
    'Utrecht',
    [1439, 1592],
    [350, 120, 200, 250, 55, 157, 175],
    'nl',
    'nutr',
    'Referência de passe de 120 € e seguro básico médio de 157 € em 2026.',
  ),
  ams: cityBudget(
    'Amesterdão',
    [1720, 2246],
    [365, 105, 220, 275, 60, 157, 185],
    'nl',
    'nams',
    'Cenário com transporte de 105 € e seguro básico médio de 157 € em 2026.',
  ),
  ein: cityBudget(
    'Eindhoven',
    [1494, 1524],
    [350, 125, 150, 180, 60, 157, 175],
    '',
    'ein nein health nllease',
    'OpenSein, 21/12/2026. Duas e três divisões incluindo a sala, 16 imóveis de cada tipo no último mês. Passe de 125 € e seguro básico médio de 157 €.',
  ),
  lon: cityBudget(
    'Londres',
    [1915, 2387],
    [325, 200, 215, 280, 42, 45, 175],
    '',
    'uk nlon band disc ukdeposit',
    'Lambeth, novembro de 2026. Médias provisórias do ONS para um e dois quartos. É uma zona de referência no sul de Londres, não uma média da capital nem uma garantia de proximidade ao trabalho. Council Tax de 2026/27 na banda D, com desconto individual de 25% se elegível.',
    'GBP',
    { levy: 'Council Tax', fixedLevy: (2047.11 * 0.75) / 12 },
  ),
  val: cityBudget(
    'Valência',
    [1482, 1672],
    [275, 35, 115, 145, 40, 45, 140],
    '',
    'va nval esdeposit',
    'Observatório da Habitação da UPV, 3.º trimestre de 2026. Médias pedidas por um e dois quartos na cidade. Referência de transporte de 35 €.',
  ),
  bcn: cityBudget(
    'Barcelona',
    [1400, 1950],
    [300, 25, 120, 160, 40, 50, 160],
    '',
    'ba nbcn esdeposit',
    'Alquilify, 20/12/2026. Medianas por número de quartos em Barcelona, só para apartamentos de longa duração.',
  ),
  alc: cityBudget(
    'Alcobendas',
    [55 * 18.1, 75 * 18.1],
    [300, 45, 145, 180, 45, 50, 150],
    'area',
    'ac nmad esdeposit',
    'Alcobendas, 18,10 €/m². Outros custos aproximados por Madrid, com margem para o passe interurbano.',
  ),
  bol: cityBudget(
    'Bolonha',
    [55 * 16.4, 75 * 16.4],
    [300, 39, 150, 195, 40, 45, 150],
    'area',
    'bo nbol',
    'Bolonha, 16,40 €/m². Passe de 39 € como referência.',
  ),
  gen: cityBudget(
    'Gent',
    [920, 1150],
    [330, 53, 165, 215, 60, 50, 155],
    '',
    'ge ngen',
    'Medianas pedidas por apartamentos de um e dois quartos na Rentumo entre 08/09 e 07/12/2026. Passe de cerca de 53 €.',
  ),
  bru: cityBudget(
    'Bruxelas',
    [1210, 1560],
    [340, 56, 180, 225, 65, 50, 165],
    '',
    'brussels nbru',
    'Medianas pedidas na cidade de Bruxelas para um e dois quartos em dezembro de 2026. Passe de 56 € como referência.',
  ),
  ath: cityBudget(
    'Atenas',
    [720, 1100],
    [275, 27, 135, 180, 45, 50, 130],
    '',
    'athens nath',
    'Medianas dos anúncios da região de Atenas entre setembro e dezembro de 2026. Passe de 27 € como referência.',
  ),
  sof: cityBudget(
    'Sófia',
    [600, 800],
    [245, 26, 110, 145, 35, 45, 120],
    '',
    'sofia nsof',
    'Medianas de dezembro de 2026 para duas e três divisões, incluindo a sala. Passe de cerca de 26 €.',
  ),
  ber: cityBudget(
    'Berlim',
    [930, 1363],
    [330, 63, 255, 325, 55, 50, 165],
    '',
    'berlin nber',
    'Medianas em Berlim nos três meses até dezembro de 2026. Apartamentos sem mobília de duas e três divisões, sem encargos. Passe de 63 €. Reserva de saúde além de contribuições que saiam do vencimento.',
  ),
  zur: cityBudget(
    'Zurique',
    [1497, 1628],
    [500, 88, 175, 215, 75, 465, 250],
    '',
    'zh nzur swiss',
    'Medianas municipais de 2026 para duas e três divisões com sala, incluindo contratos em vigor. Um contrato novo pode custar mais. Prémio nacional médio para adultos, cerca de 465 CHF, sem franquia.',
    'CHF',
  ),
  sg: cityBudget(
    'Singapura',
    [3400, 4200],
    [650, 200, 175, 225, 50, 175, 300],
    '',
    'sg sgN nsg ep epmed stamp sglease',
    'Medianas de contratos URA de apartamentos privados, 3.º trimestre de 2026, análise PropertyMeter. Exclui quartos e habitação HDB. A NUS dá uma referência estudantil fora do campus de 400–800 SGD para alimentação e 200–300 SGD para transportes. Confirma o seguro, que pode ficar a teu cargo.',
    'SGD',
  ),
  du: cityBudget(
    'Dubai',
    [5417, 7500],
    [1300, 275, 650, 850, 560, 250, 650],
    'uae',
    'du ndu dufee deposit',
    'Medianas mensais equivalentes de novos contratos DLD, janeiro a julho de 2026, análise AKT. Taxa municipal de 5% da renda discriminada à parte da fatura de serviços. Seguro obrigatório, com reserva para despesas não cobertas.',
    'AED',
    { levy: 'Taxa municipal', rate: 0.05 },
  ),
  ad: cityBudget(
    'Abu Dhabi',
    [72853 / 12, 105709 / 12],
    [1250, 95, 600, 800, 540, 250, 600],
    'uae',
    'ad nad adfee',
    'ADREC e Prop971, 3.º trimestre de 2026. Mediana das médias distritais, incluindo renovações. T1 de 72 853 AED e T2 de 105 709 AED por ano. Taxa municipal de 5% para inquilino estrangeiro. Seguro obrigatório, com reserva para despesas não cobertas.',
    'AED',
    { levy: 'Taxa municipal', rate: 0.05 },
  ),
  doha: cityBudget(
    'Doha',
    [5750, 8500],
    [1250, 110, 275, 350, 460, 250, 600],
    '',
    'doha ndoha qar',
    'Pontos médios das gamas de anúncios do Qatar Living em junho de 2026. T1 de 4 000 a 7 500 QAR e T2 de 6 000 a 11 000 QAR. Cenário sujeito à zona e à mobília.',
    'QAR',
  ),
  // Reserva de mercado, sem vaga associada nesta consulta.
  ri: cityBudget(
    'Riade',
    [33000 / 12, 53000 / 12],
    [1150, 140, 400, 600, 340, 250, 550],
    '',
    'ri nri',
    'Medianas pedidas de 33 000 e 53 000 SAR por ano na análise Ejari de 2026. Não são contratos assinados.',
    'SAR',
  ),
};
