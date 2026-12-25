export function bindRail(panelState) {
  const { orderedTech, techText, techRank, techChip, techEvidence } = panelState.technology;
  const { list, icon, $, motion, finish, stop, $$, body, focusOn, announce, reduced } =
    panelState.dom;
  const { jobs } = panelState.catalog;
  const {
    originalOrder,
    isSaved,
    records,
    card,
    status,
    count,
    onBoard,
    visible,
    boardOrder,
    save,
    idx,
    matches,
    boardFilters,
  } = panelState.session;
  const { insertDates } = panelState.facets;
  const { browseActions, resetDecisionFeedback, showDestination, clearPassage } =
    panelState.decisions;

  const cards = [];
  function connectCards() {
    for (const node of list.querySelectorAll('article[data-i]'))
      cards[Number(node.dataset.i)] = node;
    for (const button of $$('.moreTech')) {
      button.onpointerenter = (e) => {
        if (e.pointerType === 'mouse' && !pinned && !list.classList.contains('moving'))
          showTech(button);
      };
      button.onpointermove = (e) => {
        if (
          e.pointerType === 'mouse' &&
          !pinned &&
          !list.classList.contains('moving') &&
          techAnchor !== button
        )
          showTech(button);
      };
      button.onpointerleave = scheduleDismiss;
      // Tab pode fazer a lista deslocar-se para revelar o botão. Posicionar
      // a janela depois desse deslocamento evita fechá-la no mesmo gesto.
      button.onfocus = () => {
        if (!button.matches(':focus-visible')) return;
        requestAnimationFrame(() => {
          if (document.activeElement === button && !pinned) showTech(button);
        });
      };
      button.onblur = () => {
        if (button === techAnchor) hideTech();
      };
      button.onclick = (e) => {
        e.stopPropagation();
        if (techAnchor === button && pinned) {
          hideTech();
          return;
        }
        showTech(button);
        pinned = true;
      };
    }
  }
  function releaseCards() {
    cards.length = 0;
    for (const rule of list.querySelectorAll('.dateRule')) rule.remove();
    hideTech(true);
    renderedOrder = originalOrder;
  }
  let renderedOrder = originalOrder;
  const techPop = $('#techPop');
  let techAnchor = null,
    pinned = false,
    dismissTimer;
  function hideTech(immediate = false) {
    clearTimeout(dismissTimer);
    if (!techAnchor) return;
    if (techAnchor.matches('button')) techAnchor.setAttribute('aria-expanded', 'false');
    techAnchor = null;
    pinned = false;
    techPop.inert = true;
    const out =
      !immediate &&
      motion(
        techPop,
        [{ opacity: getComputedStyle(techPop).opacity }, { opacity: 0 }],
        112,
        'ease-out',
        'forwards',
      );
    finish(out, () => {
      if (!techAnchor) techPop.hidden = true;
    });
  }
  function showTech(button) {
    clearTimeout(dismissTimer);
    if (techAnchor === button) return;
    hideTech(true);
    stop(techPop);
    techAnchor = button;
    techPop.inert = false;
    const compact = button.hasAttribute('data-kept');
    if (!compact) button.setAttribute('aria-expanded', 'true');
    const vacancy = jobs[Number(button.dataset.more)];
    const labels = orderedTech(vacancy).slice(
      compact ? Number(button.dataset.kept) : Number(button.dataset.preview),
    );
    techPop.innerHTML = labels
      .map((t) =>
        compact && techRank(t) < techEvidence.length
          ? '<span class="chip">' + icon('check') + techText(t) + '</span>'
          : techChip(t),
      )
      .join('');
    techPop.hidden = false;
    const r = button.getBoundingClientRect(),
      w = techPop.offsetWidth,
      h = techPop.offsetHeight;
    if (compact) techPop.dataset.anchorTop = String(r.top);
    const x = Math.max(9, Math.min(innerWidth - w - 9, r.left + (r.width - w) / 2));
    const gap = compact ? 8 : 4;
    const above =
      (!compact && r.top - h - gap > Math.max(9, $('#top').getBoundingClientRect().bottom - 7)) ||
      r.bottom + h + gap + 9 > innerHeight;
    const y = above ? Math.max(9, r.top - h - gap) : Math.min(innerHeight - h - 9, r.bottom + gap);
    techPop.style.left = Math.round(x) + 'px';
    techPop.style.top = Math.round(y) + 'px';
    techPop.style.transformOrigin = r.left + r.width / 2 - x + 'px ' + (above ? 'bottom' : 'top');
    motion(
      techPop,
      [
        { opacity: 0.15, clipPath: 'inset(' + (above ? '27% 9% 0' : '0 9% 27%') + ' round 23px)' },
        { opacity: 1, clipPath: 'inset(-38px round 23px)' },
      ],
      212,
      'cubic-bezier(.19,.8,.24,1)',
    );
  }
  function scheduleDismiss() {
    clearTimeout(dismissTimer);
    dismissTimer = setTimeout(() => {
      if (
        techAnchor &&
        !pinned &&
        !techAnchor.matches(':hover,:focus-visible') &&
        !techPop.matches(':hover')
      )
        hideTech();
    }, 110);
  }
  body.addEventListener(
    'scroll',
    () => {
      if (
        techAnchor?.hasAttribute('data-kept') &&
        (techAnchor.closest('[inert]') ||
          Math.abs(techAnchor.getBoundingClientRect().top - Number(techPop.dataset.anchorTop)) > 1)
      )
        hideTech(true);
    },
    { passive: true },
  );
  techPop.onpointerenter = () => clearTimeout(dismissTimer);
  techPop.onpointerleave = scheduleDismiss;
  techPop.onpointerdown = (e) => e.preventDefault();
  panelState.lifetime.listen(document, 'pointerdown', (e) => {
    if (techAnchor && !techAnchor.contains(e.target) && !techPop.contains(e.target)) hideTech();
  });
  list.addEventListener('scroll', () => hideTech(true), { passive: true });
  panelState.lifetime.listen(window, 'resize', () => hideTech(true));
  function updateStar(el, i) {
    const fav = isSaved(records[i]);
    el.setAttribute('aria-pressed', String(fav));
    el.dataset.tip = fav ? 'Retirar das guardadas' : 'Guardar vaga';
    el.setAttribute('aria-label', el.dataset.tip + ' · ' + jobs[i].title);
  }
  function renderRead(el, i, prefix = '') {
    const r = records[i];
    const state = el.querySelector('.readState');
    if (state.dataset.read !== String(r.read)) {
      state.dataset.read = String(r.read);
      const label =
        '<span class="readLabel" id="' +
        prefix +
        'seen-' +
        i +
        '">' +
        (r.read ? icon('read') + 'Lida' : '<span class="dot"></span>Por ler') +
        '</span>';
      state.innerHTML = r.read
        ? '<button class="markUnread" type="button" data-unread="' +
          i +
          '" data-tip="Marcar como não lida">' +
          label +
          '</button>'
        : label;
      if (r.read)
        state.firstElementChild.setAttribute(
          'aria-label',
          'Lida · Marcar como não lida · ' + jobs[i].title + ' · ' + jobs[i].company,
        );
    }
  }
  function updateItem(i) {
    const el = card(i),
      r = records[i],
      selected = i === panelState.session.active;
    el.classList.toggle('lida', r.read);
    el.classList.toggle('current', selected);
    el.querySelector('.pick').setAttribute('aria-current', String(selected));
    renderRead(el, i);
    el.querySelector('.itemFoot > :last-child').innerHTML = status(i, true);
    updateStar(el.querySelector('.star'), i);
  }
  function changeLabel(el, text, dir) {
    if (el.textContent === text) return;
    el.textContent = text;
    motion(
      el,
      [
        { opacity: 0.26, transform: 'translateX(' + dir * 4 + 'px)' },
        { opacity: 1, transform: 'none' },
      ],
      200,
    );
  }

  function refreshSalary() {
    const payButton = $('#salaryOnly');
    payButton.setAttribute('aria-pressed', String(panelState.session.salaryOnly));
    payButton.dataset.tip = panelState.session.salaryOnly
      ? 'Remover filtro de salário'
      : 'Só com salário';
  }
  function updateFilters() {
    refreshSalary();
    const best = panelState.session.sortMode === 'fit';
    const trigger = $('#sortOffers');
    trigger.setAttribute(
      'aria-label',
      best ? 'Ordenar vagas · maior encaixe' : 'Ordenar vagas · mais recentes',
    );
    trigger.dataset.tip = trigger.getAttribute('aria-label');
    trigger.classList.toggle('selected', best);
    $('#sortLabel').textContent = best ? 'Maior encaixe' : 'Mais recentes';
    for (const entry of $$('#sortMenu [data-sort]'))
      entry.setAttribute(
        'aria-checked',
        String(entry.dataset.sort === panelState.session.sortMode),
      );
    for (const el of $$('#filters button')) {
      const number = el.querySelector('.n'),
        next = String(count(el.dataset.filter));
      if (number.textContent !== next) number.textContent = next;
    }
    panelState.segments.inboxSegments.update(panelState.session.filter);
  }
  // O estado acessível muda de imediato. Só o desenho anterior acaba de sair.
  function swapRegion(el, show, animate, dy = 6) {
    const entering = el.hidden || el.inert;
    if (show === !entering) return;
    const from = el.hidden
      ? { opacity: 0, transform: el === list ? 'scale(.99)' : 'translateY(' + dy + 'px)' }
      : visualFrame(el);
    stop(el);
    el.inert = !show;
    if (show) el.hidden = false;
    const to = show
      ? { opacity: 1, transform: 'none' }
      : { opacity: 0, transform: 'translateY(-4px)' };
    const a =
      animate &&
      motion(el, [from, to], show ? 225 : 128, show ? 'cubic-bezier(.2,.62,.25,1)' : 'ease-out');
    if (!show)
      finish(a, () => {
        if (el.inert) el.hidden = true;
      });
  }
  function visualFrame(el) {
    const c = getComputedStyle(el);
    return { opacity: c.opacity, transform: c.transform };
  }
  function renderList(animate = false, keepSelected = false) {
    panelState.navigation.refreshCount();
    panelState.filters.refreshOrigins();
    if (!onBoard()) {
      panelState.navigation.renderStream(animate);
      return;
    }
    if (!cards.length) return;
    const empty = $('#empty'),
      welcome = $('.welcome');
    const bounds = list.getBoundingClientRect();
    const before = animate
      ? cards.map((el) => {
          if (el.hidden) return null;
          const r = el.getBoundingClientRect();
          return r.bottom > bounds.top && r.top < bounds.bottom ? r.top : null;
        })
      : [];
    const showing = visible();
    if (
      keepSelected &&
      panelState.session.active >= 0 &&
      !showing.includes(panelState.session.active)
    )
      showing.push(panelState.session.active);
    const any = showing.length > 0,
      swapping = any === (list.hidden || list.inert);
    if (!any) {
      const noOrigin = !count('all');
      const readCount =
        panelState.search.words.length && panelState.session.filter === 'unread'
          ? count('read')
          : 0;
      const jump = $('[data-action=onlyRead]');
      jump.hidden = !readCount;
      jump.textContent = 'Ver nas lidas (' + readCount + ')';
      const title = readCount
        ? 'Sem resultados por ler'
        : panelState.search.words.length
          ? 'Sem resultados nesta vista'
          : noOrigin
            ? 'Sem vagas com estes filtros'
            : panelState.session.filter === 'unread'
              ? 'Todas as vagas foram lidas'
              : panelState.session.filter === 'read'
                ? 'Sem vagas lidas'
                : panelState.session.filter === 'saved'
                  ? 'Sem vagas guardadas'
                  : 'Sem vagas';
      const changed = $('#emptyTitle').textContent !== title;
      $('#emptyIcon').innerHTML = icon(
        noOrigin ? 'globe' : panelState.session.filter === 'saved' ? 'bookmark' : 'read',
      );
      $('#emptyTitle').textContent = title;
      if (animate && !swapping && changed)
        motion($('#emptyTitle'), [{ opacity: 0.25 }, { opacity: 1 }], 160);
    }
    swapRegion(list, any, animate);
    swapRegion(empty, !any, animate);
    swapRegion(welcome, any, animate, 3);
    // A ordem de tabulação acompanha a leitura. Reutilizar os mesmos nós e
    // medir a transição de cada vaga a partir da posição desse mesmo cartão.
    const order = boardOrder();
    if (any && order.some((i, k) => i !== renderedOrder[k])) {
      cards.forEach(stop);
      list.append(...order.map(card));
      renderedOrder = order;
    }
    if (any)
      for (const i of order) {
        updateItem(i);
        card(i).hidden = !showing.includes(i);
      }
    insertDates(showing, order);
    if (animate && !swapping)
      for (const i of showing) {
        const el = card(i),
          rect = el.getBoundingClientRect();
        if (rect.top > bounds.bottom || rect.bottom < bounds.top) continue;
        const dy = before[i] === null ? 9 : Math.max(-18, Math.min(18, before[i] - rect.top));
        if (Math.abs(dy) > 0.5)
          motion(
            el,
            [
              { opacity: before[i] === null ? 0.12 : 1, transform: 'translateY(' + dy + 'px)' },
              { opacity: 1, transform: 'none' },
            ],
            240,
          );
      }
    updateFilters();
    panelState.filters.fadeEdge();
  }
  function markUnread(i, button) {
    if (!records[i].read) return;
    const restore = button === document.activeElement;
    const leaving = onBoard() && panelState.session.filter === 'read',
      position = leaving ? visible().indexOf(i) : -1;
    records[i].read = false;
    delete records[i].readAt;
    save();
    if (panelState.session.page === 'find') {
      const el = button.closest('.feedRow');
      panelState.navigation.renderStream();
      if (restore) focusOn(el.querySelector('[data-feed]'));
      motion(
        el.querySelector('.dot'),
        [
          { opacity: 0.4, scale: '.72' },
          { opacity: 1, scale: '1' },
        ],
        195,
      );
      announce(jobs[i].title + ' · Marcada como não lida.');
      return;
    }
    if (leaving) {
      hideTech(true);
      if (panelState.session.active === i) panelState.detail.closeDetail(false);
      else renderList(true);
      if (restore) {
        const ids = visible(),
          next = ids[position] ?? ids.at(-1);
        const target =
          next === undefined ? $('#empty button:not([hidden])') : card(next).querySelector('.pick');
        focusOn(target);
        if (next !== undefined) card(next).scrollIntoView({ block: 'nearest' });
      }
    } else {
      updateItem(i);
      updateFilters();
      if (restore) focusOn(card(i).querySelector('.pick'));
      motion(
        card(i).querySelector('.dot'),
        [
          { opacity: 0.4, scale: '.72' },
          { opacity: 1, scale: '1' },
        ],
        195,
      );
    }
    panelState.filters.refreshOrigins();
    announce(jobs[i].title + ' · Marcada como não lida.');
  }
  let bookmarkFlight;
  function showBookmark(button, keep) {
    bookmarkFlight?.remove();
    if (!button || reduced.matches) return;
    const emblem = button.querySelector('svg'),
      dest = $('[data-filter=saved]');
    const start = button.getBoundingClientRect(),
      end = dest.getBoundingClientRect();
    motion(
      emblem,
      [
        { transform: 'scale(.83)' },
        { transform: 'translateY(-2px) scale(1.28) rotate(-8deg)', offset: 0.37 },
        { transform: 'scale(.97) rotate(2deg)', offset: 0.74 },
        { transform: 'none' },
      ],
      395,
      'cubic-bezier(.22,.71,.22,1)',
    );
    if (!keep || !end.width || !start.width) return;
    const mark = document.createElement('span');
    bookmarkFlight = mark;
    mark.className = 'saveFlight';
    mark.setAttribute('aria-hidden', 'true');
    mark.innerHTML = icon('bookmark');
    mark.style.left = start.x + start.width / 2 - 15 + 'px';
    mark.style.top = start.y + start.height / 2 - 15 + 'px';
    const x = end.x + end.width / 2 - start.x - start.width / 2,
      y = end.y + end.height / 2 - start.y - start.height / 2;
    document.body.append(mark);
    const a = motion(
      mark,
      [
        { opacity: 0.4, transform: 'scale(.65)' },
        {
          opacity: 1,
          transform: 'translate(' + x * 0.23 + 'px,' + (y * 0.33 - 25) + 'px) scale(1.09)',
          offset: 0.38,
        },
        { opacity: 0.92, transform: 'translate(' + x + 'px,' + y + 'px) scale(.65)', offset: 0.86 },
        { opacity: 0, transform: 'translate(' + x + 'px,' + y + 'px) scale(.3)' },
      ],
      515,
      'cubic-bezier(.3,.04,.24,1)',
    );
    a.onfinish = () => {
      mark.remove();
      if (bookmarkFlight === mark) bookmarkFlight = null;
    };
  }
  function toggleFavorite(i, button) {
    const r = records[i];
    const keep = !isSaved(r),
      wasFocused = button === document.activeElement;
    const leaving =
      onBoard() &&
      ((panelState.session.filter === 'saved' && !keep) ||
        (button && keep && panelState.session.filter === 'unread'));
    const position = leaving ? visible().indexOf(i) : -1;
    r.fav = keep;
    if (keep) r.savedAt = Date.now();
    else delete r.savedAt;
    save();
    updateStar(card(i).querySelector('.star'), i);
    // Medir a origem do marcador enquanto o cartão ainda está na lista.
    if (button) showBookmark(button, keep);
    if (leaving) {
      hideTech(true);
      if (i === panelState.session.active) panelState.detail.closeDetail(false);
      else
        renderList(true, panelState.session.filter === 'unread' && panelState.session.active >= 0);
      if (wasFocused) {
        const ids = visible(),
          next = ids[position] ?? ids.at(-1);
        const target =
          next === undefined ? $('#empty button:not([hidden])') : card(next).querySelector('.pick');
        focusOn(target);
        target?.scrollIntoView({ block: 'nearest' });
      }
    } else if (onBoard()) {
      updateFilters();
      if (
        button &&
        i === panelState.session.active &&
        panelState.session.view === 'job' &&
        !idx(i)
      ) {
        panelState.detail.actionMarkup = browseActions(i);
        $('#actions').innerHTML = panelState.detail.actionMarkup;
      }
    }
    if (button && onBoard()) {
      resetDecisionFeedback();
      if (keep) showDestination(true);
    }
    announce(
      jobs[i].title + (keep ? ' em Guardadas.' : ' retirada das guardadas. Continua em Vagas.'),
    );
  }
  function setFilter(f) {
    resetDecisionFeedback();
    clearPassage();
    hideTech(true);
    const retain =
      panelState.session.active >= 0 &&
      matches(records[panelState.session.active], f, panelState.session.active);
    if (panelState.session.active >= 0 && !retain) panelState.detail.closeDetail(false);
    panelState.session.filter = boardFilters[panelState.session.page] = f;
    list.scrollTop = 0;
    renderList(true);
    if (retain) {
      card(panelState.session.active).scrollIntoView({ block: 'nearest' });
      panelState.session.savedScroll = list.scrollTop;
      if (panelState.session.view === 'job') {
        panelState.detail.renderDetail();
        focusOn($('#filters [aria-pressed=true]'));
      }
    }
    panelState.filters.measure();
    const n = count(f);
    announce(
      n === 0
        ? $('#emptyTitle').textContent
        : n === 1
          ? '1 vaga encontrada.'
          : n + ' vagas encontradas.',
    );
  }

  return {
    connectCards,
    releaseCards,
    changeLabel,
    setFilter,
    get renderedOrder() {
      return renderedOrder;
    },
    set renderedOrder(value) {
      renderedOrder = value;
    },
    toggleFavorite,
    cards,
    hideTech,
    visualFrame,
    renderList,
    get techAnchor() {
      return techAnchor;
    },
    set techAnchor(value) {
      techAnchor = value;
    },
    markUnread,
    showTech,
    scheduleDismiss,
    refreshSalary,
    renderRead,
    swapRegion,
  };
}
