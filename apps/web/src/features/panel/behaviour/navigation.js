import { workspacePages } from '../routes';
const pageNames = Object.fromEntries(
  Object.entries(workspacePages).map(([id, page]) => [id, page.title]),
);

export function bindNavigation(panelState) {
  const { $, focusOn, list, stop, motion, small, announce, btn, reduced } = panelState.dom;
  const { records, stream, onBoard, originFilters, count, hasPay, save } = panelState.session;
  const { hideMenu, measure, refreshOrigins, fadeEdge } = panelState.filters;
  const { hideTech, renderList, refreshSalary, swapRegion } = panelState.rail;
  const { pagesButton, refreshCount } = panelState.menu;
  const { segmented, inboxSegments } = panelState.segments;
  const { closeDetail, openDetail } = panelState.detail;
  const { viewTabs, askErase } = panelState.drafts;
  const { selectDetailView } = panelState.swipe;
  const { resetDecisionFeedback, clearPassage } = panelState.decisions;
  const { hideSearch, syncQuery, searchMatches } = panelState.search;
  const { jobs } = panelState.catalog;
  const { fromOrigin } = panelState.origins;
  const { hasReason, isOverlay } = panelState.facets;
  const sections = {
    find: [
      ['new', 'Por decidir'],
      ['saved', 'Guardadas'],
      ['dismiss', 'Descartadas'],
    ],
    log: [
      ['all', 'Tudo'],
      ['work', 'Rascunhos'],
      ['check', 'Revisões'],
    ],
  };
  const facet = { find: 'new', log: 'all' };
  const subTabs = {};
  for (const [k, options] of Object.entries(sections)) {
    subTabs[k] = segmented($('#' + k + 'Filter'), {
      key: 'facet',
      value: facet[k],
      options,
      select: (v) => {
        if (panelState.session.active >= 0) closeDetail(false);
        facet[k] = v;
        stream.scrollTop = 0;
        subTabs[k].update(v);
        renderStream(true);
      },
    });
  }
  const detailTabs = segmented(viewTabs, {
    key: 'view',
    value: 'job',
    options: [
      ['job', 'Ver vaga'],
      ['track', 'Acompanhamento'],
    ],
    select: selectDetailView,
  });
  const emptyStream = {
    log: {
      all: 'Ainda não há atividade local',
      work: 'Sem registos de rascunhos',
      check: 'Sem revisões locais',
    },
    find: {
      new: 'Sem vagas por decidir',
      saved: 'Sem vagas guardadas',
      dismiss: 'Sem vagas descartadas',
    },
  };
  const summary = {
    inbox: 'Seleciona uma vaga',
    tasks: 'Seleciona uma candidatura',
    log: 'Seleciona um evento para ver o registo',
    find: 'Seleciona uma vaga para ver o anúncio',
  };
  const positions = { inbox: 0, tasks: 0, log: 0, find: 0 };

  // The App Router mounts one leaf at a time. Scroll positions and user
  // filters belong to their own lists and survive same-session navigation.
  const salary = { inbox: false, find: false };
  let streamView;
  // A settings route can hide the entire workspace before a leaf's cleanup.
  // Cache only the visible rail so a hidden element's zero cannot replace it.
  const workspace = $('.workspace');
  function rememberPosition(rail) {
    if (workspace.hidden || rail.hidden || !rail.childElementCount) return;
    if ((onBoard() ? list : stream) !== rail) return;
    positions[panelState.session.page] = rail.scrollTop;
  }
  for (const rail of [list, stream])
    panelState.lifetime.listen(rail, 'scroll', () => rememberPosition(rail), { passive: true });

  function release(page) {
    if (page !== panelState.session.page) return;
    rememberPosition(onBoard() ? list : stream);
    if (page in salary) salary[page] = panelState.session.salaryOnly;
    streamView = undefined;
  }
  function resetPositions() {
    for (const page in positions) positions[page] = 0;
    salary.inbox = salary.find = false;
    laneScroll.fill(0);
    selectLane('0');
  }
  function restoreInbox() {
    renderList(false, panelState.session.active >= 0);
    list.scrollTop = positions.inbox;
    inboxSegments.resize();
    measure();
  }
  function open(to, start, view) {
    const old = panelState.session.page;
    const changed = old !== to;
    if (changed) {
      resetDecisionFeedback();
      clearPassage();
      hideTech(true);
      hideMenu(false);
      if (panelState.session.active >= 0) closeDetail(false);
    }
    panelState.session.page = to;
    panelState.session.salaryOnly = salary[to] ?? false;
    const inbox = onBoard();
    streamView = view;
    hideSearch(false);
    syncQuery();
    const title = $('h1');
    $('#summaryTitle').textContent = summary[panelState.session.page];
    $('#listpane').setAttribute('aria-label', pageNames[panelState.session.page]);
    stream.hidden = inbox;
    if (!inbox) {
      stop(list);
      list.hidden = true;
      list.inert = true;
      $('#empty').hidden = true;
      $('#empty').inert = true;
      subTabs[panelState.session.page]?.resize();
      if (panelState.session.page === 'tasks') lanes.resize();
      renderStream(false, positions[to]);
    }
    measure();
    if (start || !changed) return;
    const dx = Object.keys(pageNames).indexOf(old) < Object.keys(pageNames).indexOf(to) ? 1 : -1;
    motion(
      title,
      [
        { opacity: 0.42, transform: 'translateX(' + dx * 8 + 'px)' },
        { opacity: 1, transform: 'none' },
      ],
      210,
    );
    motion(
      small.matches ? (inbox ? list : stream) : $('#listWindow'),
      [
        { opacity: 0.44, transform: 'translateX(' + dx * 12 + 'px)' },
        { opacity: 1, transform: 'none' },
      ],
      235,
    );
    focusOn(pagesButton);
    announce(
      pageNames[panelState.session.page] +
        '. ' +
        (inbox ? count(panelState.session.filter) + ' vagas.' : stream.getAttribute('aria-label')),
    );
  }

  function triageIds(tokens = panelState.search.words) {
    const ids = [];
    for (const [i, r] of records.entries()) {
      const j = jobs[i];
      if (
        !j.discovery ||
        !hasPay(j) ||
        !searchMatches(i, tokens) ||
        r.choice !== facet.find ||
        !hasReason(j) ||
        !fromOrigin(j)
      )
        continue;
      ids.push(i);
    }
    return ids;
  }

  // Apenas preparações locais. Não existe origem de comprovativos nem transição para concluída.
  // A coluna conserva a posição quando a ficha muda de fase ou se fecha.
  let workLane = '0';
  const laneScroll = [0, 0, 0];
  const laneLabels = ['Rascunhos', 'Pendentes', 'Concluídas'];
  const lanes = segmented($('#workTools'), {
    key: 'lane',
    value: workLane,
    options: laneLabels.map((t, k) => [String(k), t, 0]),
    select: (v) => selectLane(v, true),
  });
  function selectLane(value, animate = false) {
    const dir = Math.sign(+value - Number(workLane));
    workLane = value;
    lanes.update(value, animate);
    for (const el of stream.querySelectorAll('.workGroup')) {
      el.classList.toggle('activeLane', el.dataset.lane === value);
      const list = el.querySelector('.workList');
      if (list.clientHeight) list.scrollTop = laneScroll[el.dataset.lane];
      if (animate && el.dataset.lane === value)
        motion(
          el,
          [
            { opacity: 0.52, transform: 'translateX(' + dir * 10 + 'px)' },
            { opacity: 1, transform: 'none' },
          ],
          230,
        );
    }
  }
  function renderStream(animate = false, position = stream.scrollTop) {
    if (onBoard() || !streamView) return;
    refreshOrigins();
    refreshSalary();
    const page = panelState.session.page;
    const entries = streamView.select(panelState, {
      filter: facet[page],
      ids: page === 'find' ? triageIds() : [],
    });
    const rows = entries.rows;
    const emptyLabel =
      panelState.session.page === 'tasks'
        ? 'Sem candidaturas iniciadas'
        : panelState.session.page === 'find' &&
            (panelState.session.salaryOnly ||
              panelState.search.words.length ||
              originFilters.find !== 'all' ||
              panelState.facets.reason !== 'all')
          ? 'Sem vagas com estes filtros'
          : emptyStream[panelState.session.page][facet[panelState.session.page]];
    const key = document.activeElement?.dataset.feed;
    const label = rows.length
      ? rows.length + ' ' + (rows.length === 1 ? 'resultado' : 'resultados')
      : emptyLabel;
    stream.setAttribute('aria-label', label);
    swapRegion($('.welcome'), !!rows.length, animate);
    streamView.publish({
      root: stream,
      entries,
      emptyLabel,
      committed() {
        if (panelState.session.page !== page || !streamView) return;
        stream.scrollTop = position;
        if (page === 'tasks') {
          for (const col of stream.querySelectorAll('.workList')) {
            const lane = col.parentElement.dataset.lane;
            $('#workTools [data-lane="' + lane + '"] .n').textContent = String(
              col.querySelectorAll('.workUnit').length,
            );
            col.onscroll = () => {
              if (col.clientHeight) laneScroll[lane] = col.scrollTop;
            };
          }
          selectLane(workLane);
          lanes.resize();
        }
        if (key) focusOn(stream.querySelector('[data-feed="' + key + '"]'));
        fadeEdge(stream);
        if (animate) animateFeed(page);
      },
    });
  }
  function animateFeed(page) {
    if (page === 'log') {
      for (const row of stream.children) {
        if (row.offsetTop > stream.clientHeight + stream.scrollTop + 100) break;
        motion(
          row,
          [
            { opacity: 0.74, translate: '0 3px' },
            { opacity: 1, translate: '0 0' },
          ],
          194,
        );
      }
    } else
      motion(
        stream,
        [
          { opacity: 0.4, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'none' },
        ],
        210,
      );
    announce(stream.getAttribute('aria-label'));
  }
  function discoveryActions(i) {
    const choice = records[i].choice;
    if (choice === 'saved') return btn('restore', 'Retirar das guardadas', 'secondary');
    if (choice === 'dismiss')
      return btn('restore', 'Voltar a mostrar', 'secondary') + btn('keep', 'Guardar vaga');
    return btn('reject', 'Descartar', 'secondary') + btn('keep', 'Guardar vaga');
  }
  function decide(step) {
    const i = panelState.session.active,
      r = records[i];
    if (!jobs[i].discovery || panelState.session.page !== 'find') return;
    r.choice = step === 'keep' ? 'saved' : step === 'reject' ? 'dismiss' : 'new';
    save();
    closeDetail(false);
    renderStream(true);
    focusOn(stream.querySelector('button') || $('#findFilter [aria-pressed=true]'));
    const dest = $('#findFilter [data-facet="' + r.choice + '"]');
    motion(
      dest,
      [
        { backgroundColor: '#7bdfed00' },
        { backgroundColor: '#7bdfed42', offset: 0.4 },
        { backgroundColor: '#7bdfed00' },
      ],
      540,
    );
    announce('Vaga em ' + dest.textContent + '.');
  }
  stream.onclick = (e) => {
    const b = e.target.closest('[data-job]');
    if (!b) return;
    const i = +b.dataset.job;
    if ('erase' in b.dataset) {
      askErase(i, b);
      return;
    }
    openDetail(
      i,
      b,
      isOverlay() ? 'track' : 'job',
      b.dataset.entry === undefined ? null : +b.dataset.entry,
    );
  };
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
  list.addEventListener(
    'pointermove',
    (e) => {
      if (reduced.matches || !finePointer.matches || e.pointerType !== 'mouse') return;
      const item = e.target.closest('.item');
      if (!item) return;
      const r = item.getBoundingClientRect();
      item.style.setProperty('--light-x', Math.round(e.clientX - r.left) + 'px');
      item.style.setProperty('--light-y', Math.round(e.clientY - r.top) + 'px');
    },
    { passive: true },
  );
  refreshCount();

  return {
    open,
    restoreInbox,
    release,
    resetPositions,
    renderStream,
    refreshCount,
    detailTabs,
    discoveryActions,
    get workLane() {
      return workLane;
    },
    selectLane,
    pagesButton,
    decide,
    facet,
    subTabs,
    lanes,
    triageIds,
  };
}
