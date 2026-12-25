import { savedKey } from '../keys';
export function bindSession(panelState) {
  const { $, readSaved, announce, icon } = panelState.dom;
  const { fitsMode, entryDates } = panelState.facets;
  const { jobs } = panelState.catalog;
  const { fromOrigin } = panelState.origins;
  const { packetFor, equalPacket, packetValid } = panelState.forms;
  const { estimate } = panelState.match;

  const states = ['Por decidir', 'Em preparação', 'Aprovação local'];
  const icons = ['wait', 'pen', 'approve'];
  const labels = states;
  const stream = $('#stream');
  let page = 'inbox';
  const isSaved = (r) => r.fav || r.choice === 'saved';
  const inInbox = (r) => !r.choice || r.choice === 'saved';
  const onBoard = () => page === 'inbox';
  const hasPay = (j) => !salaryOnly || !!panelState.facts.offerFacts.get(j).pay;
  const onPage = (j) => !j.discovery && fitsMode(j) && hasPay(j);
  const emptyFlow = () => ({ seq: 0, events: [], packet: null, approved: null });
  function defaults(j) {
    return {
      state: states[0],
      read: false,
      fav: false,
      choice: j.discovery ? 'new' : null,
      flow: emptyFlow(),
      note: '',
    };
  }
  function loadRecords() {
    const saved = readSaved(savedKey);
    return jobs.map((j) => {
      const previous = saved[j.id],
        r = defaults(j);
      if (!previous) return r;
      r.read = previous.read === true;
      if (
        r.read &&
        Number.isSafeInteger(previous.readAt) &&
        previous.readAt > 0 &&
        previous.readAt <= 8640000000000000
      )
        r.readAt = previous.readAt;
      r.fav = previous.fav === true;
      if (j.discovery && ['new', 'saved', 'dismiss'].includes(previous.choice))
        r.choice = previous.choice;
      if (isSaved(r) && Number.isSafeInteger(previous.savedAt)) r.savedAt = previous.savedAt;
      if (typeof previous.note === 'string') r.note = previous.note;
      const f = previous.flow;
      if (f && Array.isArray(f.events) && Number.isSafeInteger(f.seq)) {
        r.flow = f;
        if (f.packet) {
          // Uma revisão antiga nunca equivale à aprovação explícita destes campos.
          const current = packetFor(j, f.packet.v, f.packet);
          const same = equalPacket(current, f.approved) && packetValid(j, current);
          if (!same) f.approved = null;
          f.packet = current;
          r.state = states[same ? 2 : 1];
        }
      }
      return r;
    });
  }
  const records = loadRecords();
  function save() {
    try {
      const saved = readSaved(savedKey);
      for (const [i, j] of jobs.entries()) saved[j.id] = records[i];
      panelState.storage.setItem(savedKey, JSON.stringify(saved));
    } catch {
      announce('Este navegador não permite guardar as alterações. Ficam disponíveis nesta sessão.');
    }
  }
  let filter = 'unread',
    active = -1,
    view = 'job',
    returnFocus = null,
    savedScroll = 0,
    closing = false;
  let expanded = false,
    normalScroll = 0,
    previousView = 'job';
  const idx = (i) => states.indexOf(records[i].state);
  const boardFilters = { inbox: 'unread' };

  const originFilters = { inbox: 'all', find: 'all' };
  function matches(r, f, i, origin = originFilters[page], tokens = panelState.search.words) {
    const reading =
      f === 'all' || (f === 'saved' ? isSaved(r) : f === 'read' ? r.read : !r.read && !isSaved(r));
    return (
      panelState.search.searchMatches(i, tokens) &&
      onPage(jobs[i]) &&
      fromOrigin(jobs[i], origin) &&
      reading
    );
  }
  const count = (f, tokens = panelState.search.words) =>
    records.filter((r, i) => matches(r, f, i, originFilters[page], tokens)).length;
  // Os índices dos registos não mudam quando a lista muda de ordem.
  // A estimativa é editorial e fixa por catálogo, independente da avaliação pessoal.
  const originalOrder = jobs.flatMap((job, i) => (job.discovery ? [] : [i]));
  const scores = jobs.map((job, i) => (job.discovery ? -1 : (estimate(i)?.score ?? -1)));
  const byFit = [...originalOrder].sort((a, b) => scores[b] - scores[a] || a - b);
  const byArrival = [...byFit].sort((a, b) =>
    (entryDates.get(jobs[b].id) || '').localeCompare(entryDates.get(jobs[a].id) || ''),
  );
  let sortMode = 'date',
    salaryOnly = false;
  function boardOrder() {
    if (!onBoard()) return originalOrder;
    if (sortMode === 'fit') return byFit;
    if (filter === 'saved')
      return [...byFit].sort((a, b) => (records[b].savedAt || 0) - (records[a].savedAt || 0));
    if (filter === 'read')
      return [...byFit].sort((a, b) => (records[b].readAt || 0) - (records[a].readAt || 0));
    return byArrival;
  }
  const visible = (tokens = panelState.search.words) =>
    boardOrder().filter((i) => matches(records[i], filter, i, originFilters[page], tokens));
  const card = (i) => panelState.rail.cards[i];
  const status = (i) => {
    const k = idx(i);
    return (
      '<span class="status" data-stage="' +
      k +
      '" data-tone="' +
      icons[k] +
      '">' +
      icon(icons[k]) +
      labels[k] +
      '</span>'
    );
  };

  return {
    originFilters,
    get page() {
      return page;
    },
    set page(value) {
      page = value;
    },
    get active() {
      return active;
    },
    set active(value) {
      active = value;
    },
    get sortMode() {
      return sortMode;
    },
    set sortMode(value) {
      sortMode = value;
    },
    get filter() {
      return filter;
    },
    set filter(value) {
      filter = value;
    },
    records,
    card,
    onBoard,
    stream,
    isSaved,
    get view() {
      return view;
    },
    set view(value) {
      view = value;
    },
    get expanded() {
      return expanded;
    },
    set expanded(value) {
      expanded = value;
    },
    matches,
    get savedScroll() {
      return savedScroll;
    },
    set savedScroll(value) {
      savedScroll = value;
    },
    originalOrder,
    status,
    get salaryOnly() {
      return salaryOnly;
    },
    set salaryOnly(value) {
      salaryOnly = value;
    },
    count,
    visible,
    boardOrder,
    save,
    idx,
    boardFilters,
    get normalScroll() {
      return normalScroll;
    },
    set normalScroll(value) {
      normalScroll = value;
    },
    get previousView() {
      return previousView;
    },
    set previousView(value) {
      previousView = value;
    },
    get closing() {
      return closing;
    },
    set closing(value) {
      closing = value;
    },
    get returnFocus() {
      return returnFocus;
    },
    set returnFocus(value) {
      returnFocus = value;
    },
    labels,
    hasPay,
    defaults,
    states,
    inInbox,
  };
}
