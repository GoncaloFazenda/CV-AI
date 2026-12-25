import { dayHeading, dayOf } from '../dates';
import { arrivalsKey } from '../keys';
import reasons from '../data/reasons.json';

export function bindFacets(panelState) {
  const { readSaved, list, $ } = panelState.dom;
  const { jobs } = panelState.catalog;

  // Datas de entrada no catálogo, independentes da publicação e das consultas.
  const entryDates = new Map();
  for (const [date, ids] of Object.entries({
    '2026-12-21': [
      'buzzvel-front-end-developer',
      'ashby-design-eu-188cc71b',
      'canonical-web-5150422',
      'nexorlio-junior-full-stack-developer',
      'act-digital-4502987315',
      'sosafe-iam-79785e29',
      'spacelift-react-7097984',
      'occ-secretaria-virtual-20261204',
      'act-digital-4502472118',
      'musixmatch-c372f5da-da29-4ab8-9f4d-c4124734807e',
      'visor-ai-8790752',
      'darwin-react-3413441408714',
      'arc-logistics-q5lvex2lpm',
      'mixrank-junior-fnwsojk',
      'ytech-4502520056',
      'bairesdev-4502198179',
      'smartclip-8872136',
      'complete-solution-frontend-nextjs',
      'complete-solution-fullstack-typescript',
      'dge-trading-junior-frontend-developer',
      'dge-trading-junior-software-developer',
      'act-4050c60f-44ad-4af3-88e4-d8fbd3653680',
      'tether-frontend-desktop-engineer',
      'peekmed-fullstack-260830',
      'transperfect-frontend-vuejs-lisbon-1',
      'freeday-frontend-developer-2',
      'here-web-developer-85273',
      'koda-tech-react-4495173407',
      'rock-estate-frontend-brussels',
      'mendix-junior-f3e656f5-cb47-4c35-9e7a-00bce29c6a2d',
      'dge-trading-medior-full-stack-developer',
      'webility-full-stack-developer',
      'profitpath-frontend-17038825',
      'cyberarrow-front-end-developer-reactjs',
      'entrust-r004459',
      'unistack-senior-react-developer',
      'mayrian-junior-frontend-engineer',
      'codeimpact-remote-frontend-2',
      'powertalent-4c41b3f4',
      'explicio-senior-frontend',
      'clearwatt-product-3',
      'euphoric-4a2e6a4d',
      'codekeeper-xkcrtbczis',
      'agileactors-1232a20c9e',
      'mendix-frontend-c0de3331',
      'restream-709f87d2',
      'quantco-56ca02ab',
      'itrtech-4483490160',
      'wisepirates-frontend',
      'jumpseller-fullstack-2026',
      'dev2grow-frontend-react-angular',
      'conkord-4488409233',
      '24mag-ad1dd82f',
      'trading212-ba789615',
      'cleo-fe1b064e',
      'finsolutia-7407649',
      'finsolutia-7409297',
      'action1-7402d7d25d',
      'boi-7cc49d6079',
      'ace-frontend-react-typescript',
      'remotepeople-5079428101',
      'gaming1-1022',
      'bunch-a33ff608',
      'datasmart-frontend-js',
      'ytech-4492626227',
      'pictet-4495975759',
      'searchapi-597a1f05',
      'trading212-bd9e8f64',
      'imaginarycloud-8897208',
      'clearops-2890612',
      'brainco-d8b1b928',
      'act-c49f40ea',
      'carwow-e5dfb8cd',
      'alongside-d0474ae211',
      'bjak-92fe422f',
      'riseup-743999960668235',
      'featurebase-product-engineer',
      'amass-frontend-portugal-12m',
      'profidata-8150279',
      'seltime-69c6116ed2fc931ef643',
      'panel-b8f8162e82689353c346',
      'invoin-2a2d1286f2c3d30a0e40',
      'techrivo-full-stack-react-node',
      'hivex-qx8w4x6y',
      'present-technologies-258778',
      'volkswagen-group-services-28979',
      'volkswagen-group-services-26395',
      'dewarmte-4d7959fe',
      'thoughtlabs-react-next',
      'azeti-2933822',
      'iolabs-fullstack',
      'ddb-spain-5469700008',
      'amass-3085767',
      'hivex-LR46YR6X',
      'hivex-QW986836',
      'border-innovation-4502532119',
      'olx-frontend-himalayas-484653615',
    ],
    '2026-12-22': [
      'hometree-5059884101',
      'hometree-5059909101',
      'qualio-8204705003',
      'sandbox-interactive-8759334',
      'entangl-r7ad2cB',
      'mindfi-NW3k5c1',
      'ziina-fba4d650',
      'analog-14ed4069',
      'runna-4a3eaa39',
      'ark47-react-8607727',
      'ark47-native-8610601',
      'nemuru-timup-93458584',
      'scandiscript-fullstack-react-climate-tech',
      'lightdash-5HFvO5EmG',
    ],
  }))
    for (const id of ids) entryDates.set(id, date);
  for (const [id, date] of Object.entries(readSaved(arrivalsKey))) {
    if (
      !entryDates.has(id) &&
      typeof date === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      Number.isFinite(Date.parse(date))
    )
      entryDates.set(id, date);
  }
  let regime = 'all',
    reason = 'all';
  const workModes = { all: 'Todos os regimes', remote: 'Remoto', hybrid: 'Híbrido' };
  const reviewReasons = {
    all: 'Todos os motivos',
    level: 'Experiência',
    place: 'Localização',
    move: 'Relocalização',
    stack: 'Tecnologias',
    terms: 'Condições',
  };
  const reasonOf = (j) => reasons[j.id] || 'terms';
  const hasReason = (j) => reason === 'all' || reasonOf(j) === reason;
  const fitsMode = (j) => regime === 'all' || !!j.hybrid === (regime === 'hybrid');
  const isOverlay = () => panelState.session.page === 'tasks' || panelState.session.page === 'log';
  function sectionHeading(day, kind) {
    const prefix = kind === 'read' ? 'Lidas' : 'Adicionadas';
    if (!day) return prefix + ' anteriormente';
    const date = dayHeading(day);
    return kind === 'log'
      ? date
      : prefix + (date === 'Hoje' || date === 'Ontem' ? ' ' : ' a ') + date.toLowerCase();
  }
  function insertDates(ids, order) {
    const group =
        panelState.session.sortMode === 'date' &&
        ['read', 'unread', 'all'].includes(panelState.session.filter),
      shown = new Set(ids);
    const old = Array.from(list.querySelectorAll('.dateRule'));
    let n = 0,
      last = null;
    if (group)
      for (const i of order) {
        if (!shown.has(i)) continue;
        const day =
          panelState.session.filter === 'read'
            ? panelState.session.records[i].readAt
              ? dayOf(panelState.session.records[i].readAt)
              : ''
            : entryDates.get(jobs[i].id) || '';
        if (last === day) continue;
        last = day;
        const node = old[n++] || document.createElement('h2');
        node.className = 'dateRule';
        node.textContent = sectionHeading(day, panelState.session.filter);
        if (node.nextElementSibling !== panelState.session.card(i))
          panelState.session.card(i).before(node);
      }
    for (const node of old.slice(n)) node.remove();
  }
  function refreshScope() {
    if (!panelState.session.onBoard() && panelState.session.page !== 'find') return;
    const find = panelState.session.page === 'find',
      options = find ? reviewReasons : workModes,
      label = find ? 'Motivo' : 'Regime',
      value = find ? reason : regime;
    const b = $('#scope'),
      pop = $('#scopeMenu');
    panelState.rail.changeLabel($('#scopeLabel'), value === 'all' ? label : options[value], 1);
    b.classList.toggle('selected', value !== 'all');
    b.setAttribute('aria-label', label + ' · ' + options[value]);
    pop.setAttribute('aria-label', label);
    const markup = Object.entries(options)
      .map(
        ([v, title]) =>
          '<button type="button" role="menuitemradio" aria-checked="' +
          (v === value) +
          '" data-scope="' +
          v +
          '" tabindex="-1">' +
          title +
          '</button>',
      )
      .join('');
    if (pop.dataset.current !== label + value) {
      pop.innerHTML = markup;
      pop.dataset.current = label + value;
    }
  }
  function selectScope(v) {
    panelState.filters.hideMenu();
    if (panelState.session.active >= 0) panelState.detail.closeDetail(false);
    if (panelState.session.onBoard()) {
      regime = v;
      panelState.rail.setFilter(panelState.session.filter);
    } else {
      reason = v;
      panelState.session.stream.scrollTop = 0;
      panelState.navigation.renderStream(true);
    }
  }

  return {
    fitsMode,
    entryDates,
    insertDates,
    isOverlay,
    refreshScope,
    hasReason,
    selectScope,
    get regime() {
      return regime;
    },
    set regime(value) {
      regime = value;
    },
    get reason() {
      return reason;
    },
    set reason(value) {
      reason = value;
    },
    reviewReasons,
    reasonOf,
    sectionHeading,
  };
}
