import { payment } from '../payment';

export function bindFacts(panelState) {
  const { jobs } = panelState.catalog;
  const { placeName, originData } = panelState.origins;
  const { techText } = panelState.technology;
  const { icon, safe } = panelState.dom;
  // A origem editorial não determina onde é permitido trabalhar. Nos casos
  // ambíguos, conservar a restrição do anúncio sem inferir a modalidade.
  const specialModes = new Map(
    Object.entries({
      'musixmatch-c372f5da-da29-4ab8-9f4d-c4124734807e': [
        'Híbrido ou remoto',
        'Bolonha · Portugal por confirmar',
      ],
      'here-web-developer-85273': ['Por confirmar', 'Amesterdão ou Eindhoven'],
      'unistack-senior-react-developer': [
        'Por confirmar',
        'Horários da UE ou dos EAU · país por confirmar',
      ],
      'remotepeople-5079428101': ['Por confirmar', 'EMEA · trabalho em Portugal por confirmar'],
      'jumpseller-fullstack-2026': ['Remoto ou híbrido', 'Porto · modalidade por esclarecer'],
      'riseup-743999960668235': ['Por confirmar', 'Lisboa · possibilidade de trabalho remoto'],
      'pictet-4495975759': ['Por confirmar', 'Lisboa'],
      'ytech-4492626227': ['Por confirmar', 'Lisboa'],
      'entangl-r7ad2cB': ['Por confirmar', 'Relocalização · Singapura'],
      'mindfi-NW3k5c1': [
        'Remoto',
        'Relocalização · Singapura ou outro país elegível na Ásia ou Oceânia',
      ],
      'olx-frontend-himalayas-484653615': ['Por confirmar', 'Portugal ou Polónia por confirmar'],
      'panel-b8f8162e82689353c346': [
        'Híbrido',
        'Valência · 3 dias no escritório · residência em Espanha',
      ],
    }),
  );
  function modality(j) {
    if (specialModes.has(j.id)) return specialModes.get(j.id);
    const place = (j.location || j.summary || '').trim();
    if (/presencial/i.test(place)) return ['Presencial', place.replace(/ · Presencial$/i, '')];
    if (j.hybrid || /híbrido/i.test(place)) {
      const town = place
        .replace(/^Híbrido (?:em |no |na |· )/i, '')
        .replace(/ · híbrido\b/i, '')
        .replace(' · Idioma por confirmar', '');
      return [
        'Híbrido',
        [town, /^Tempo /i.test(j.schedule || '') ? '' : j.schedule].filter(Boolean).join(' · '),
      ];
    }
    if (/remoto/i.test(place)) {
      const where = place
        .replace(/^(100% )?remoto(?: · | (?:em |na |no |a partir de )?)?/i, '')
        .replace(/^(?: · )?Abertura por reconfirmar$/, '')
        .replace(/^Portugal$/, 'A partir de Portugal')
        .replace('Porto · 100% remoto em Portugal', 'Porto · Portugal');
      return [
        'Remoto',
        /^(mundial|todo o mundo)/i.test(where)
          ? where.replace(/^(mundial|todo o mundo)/i, 'Mundial')
          : where,
      ];
    }
    return [j.id.startsWith('ext-') ? 'Remoto' : 'Por confirmar', place];
  }
  const offerFacts = new Map(jobs.map((j) => [j, { pay: payment(j), mode: modality(j) }]));
  function cardFacts(j) {
    const {
      pay,
      mode: [kind],
    } = offerFacts.get(j);
    const summary =
      kind === 'Por confirmar'
        ? j.summary
        : kind === 'Híbrido' && !/híbrido/i.test(j.summary)
          ? 'Híbrido · ' + j.summary
          : j.summary;
    const cardMode =
      j.source.country === 'Portugal' && summary === 'Remoto em Portugal' ? 'Remoto' : summary;
    return { place: placeName(j), mode: cardMode, pay };
  }
  function overviewFacts(j) {
    const {
      pay,
      mode: [kind, where],
    } = offerFacts.get(j);
    const label = placeName(j).replace('Origem por confirmar', 'Por confirmar');
    const field = (cls, name, value, detail) =>
      '<div class="' +
      cls +
      '"><dt>' +
      name +
      '</dt><dd>' +
      value +
      (detail ? '<small>' + techText(detail) + '</small>' : '') +
      '</dd></div>';
    const location = field(
      'originGroup',
      'Origem',
      '<span class="originFact" data-region="' + originData(j).area + '">' + label + '</span>',
    );
    const work = field('modeGroup', 'Regime', techText(kind), where);
    const salary = pay
      ? field('payGroup', pay.name, '<strong>' + techText(pay.amount) + '</strong>', pay.note)
      : '';
    return location + work + salary;
  }
  const postDay = new Intl.DateTimeFormat('pt-PT', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  function jobSummary(j) {
    const pair = (term, value, cls = '') =>
      value && value !== 'Não indicado' && value !== 'Por confirmar'
        ? '<div class="' + cls + '"><dt>' + term + '</dt><dd>' + value + '</dd></div>'
        : '';
    const type = j.contract || (!j.hybrid && j.schedule);
    const contract =
      type && type !== 'Contrato'
        ? pair(/^(Tempo |Carga )/i.test(type) ? 'Tempo de trabalho' : 'Contrato', techText(type))
        : '';
    const hours = pair(
      /^Carga /i.test(j.timeLabel || '') ? 'Tempo de trabalho' : 'Horário',
      techText((j.timeLabel || '').replace(/^Carga de /, '')),
    );
    const status =
      j.source.vacancy !== 'open' && j.source.status
        ? pair('Anúncio', j.source.status.replace('Abertura por confirmar', 'Abertura a confirmar'))
        : '';
    const fields = hours + contract + status;
    return fields
      ? '<dl class="jobFacts" aria-label="Condições do anúncio">' + fields + '</dl>'
      : '';
  }
  function originalLink(j, label = 'Anúncio original', cls = '') {
    return originalLinkTo(j, j.source.url, label, cls);
  }
  function originalLinkTo(j, url, label, cls = '') {
    return (
      '<a class="sourceLink ' +
      cls +
      '" href="' +
      url +
      '" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" aria-label="' +
      label +
      ' · ' +
      j.company +
      ' (abre noutro separador)">' +
      label +
      icon('external') +
      '</a>'
    );
  }
  const publisher = (j) => (j.company === j.source.publisher ? 'Carreiras' : j.source.publisher);
  // O histórico de pesquisa conserva a data e a origem. Na ficha, só
  // acrescentamos o documento associado ou um impedimento concreto.
  function extraSource(j) {
    const s = j.source,
      warning = [s.read, s.form].find((a) => a && ['login', 'restricted'].includes(a[0]));
    if (!j.spec && !j.termsUrl && !warning) return '';
    return (
      '<div class="sourceRow">' +
      (j.spec ? originalLinkTo(j, j.spec, 'Requisitos (PDF)') : '') +
      (j.termsUrl ? originalLinkTo(j, j.termsUrl, 'Termos de candidatura') : '') +
      (warning ? '<span>' + safe(warning[1]) + '</span>' : '') +
      '</div>'
    );
  }

  return {
    offerFacts,
    publisher,
    cardFacts,
    overviewFacts,
    originalLink,
    jobSummary,
    extraSource,
    postDay,
    originalLinkTo,
  };
}
