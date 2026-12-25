export function bindFilters(panelState) {
  const { $, focusOn, finish, announce, list, sheet, small } = panelState.dom;
  const { refreshScope, hasReason, selectScope } = panelState.facets;
  const {
    originFilters,
    hasPay,
    records,
    matches,
    onBoard,
    stream,
    card,
    defaults,
    boardFilters,
    save,
  } = panelState.session;
  const { changeLabel, setFilter, hideTech, renderList, markUnread, toggleFavorite } =
    panelState.rail;
  const { jobs } = panelState.catalog;
  const { originNames, originIcon, originOptions } = panelState.origins;
  const { closeDetail, expandDetail, openDetail, go, layoutDetail, measureDock } =
    panelState.detail;
  const { showVote, scoreNotes, voteOptions, placeEstimate, placeVote } = panelState.match;
  const { clearPassage } = panelState.decisions;

  /* Filtros e menu ancorado */
  const originButton = $('#origin'),
    originMenu = $('#originMenu');
  let previousMenu = null;
  function refreshOrigins() {
    refreshScope();
    const value = originFilters[panelState.session.page];
    if (!value) return;
    changeLabel(
      $('#originLabel'),
      value === 'all' ? 'Origem' : value === 'unknown' ? 'Por confirmar' : originNames.get(value),
      1,
    );
    $('#originGlyph').innerHTML = originIcon(value);
    originButton.classList.toggle('selected', value !== 'all');
    originButton.setAttribute('aria-label', 'Origem · ' + originNames.get(value));
    // Enquanto o menu se fecha, conservar o desenho anterior até ao último quadro.
    if (!originMenu.hidden && originMenu.inert) return;
    const pool = jobs.filter((j, i) =>
      panelState.session.page === 'find'
        ? j.discovery &&
          panelState.search.searchMatches(i) &&
          hasPay(j) &&
          hasReason(j) &&
          records[i].choice === panelState.navigation.facet.find
        : matches(records[i], panelState.session.filter, i, 'all'),
    );
    const opts = originOptions(pool);
    const html = opts
      .map(({ key, section, total }, k) => {
        const selected = value === key,
          divide = k && section !== opts[k - 1].section;
        const heading =
          divide && section === 'states'
            ? '<div class="usHeading" role="presentation">Estados dos EUA</div>'
            : '';
        return (
          heading +
          '<button role="menuitemradio" data-origin="' +
          key +
          '" class="' +
          (divide && !heading ? 'divide' : '') +
          '" aria-checked="' +
          selected +
          '" tabindex="-1">' +
          originIcon(key) +
          '<span class="originText">' +
          originNames.get(key) +
          '</span><span class="n">' +
          total +
          '</span></button>'
        );
      })
      .join('');
    if (previousMenu !== html) {
      originMenu.innerHTML = html;
      previousMenu = html;
    }
  }
  function setOrigin(value) {
    if (!originNames.has(value) || !(panelState.session.page in originFilters)) return;
    if (panelState.session.active >= 0) closeDetail(false);
    originFilters[panelState.session.page] = value;
    if (onBoard()) setFilter(panelState.session.filter);
    else {
      stream.scrollTop = 0;
      panelState.navigation.renderStream(true);
    }
  }
  let openPicker = null;
  const hideMenu = (restore = true) => openPicker?.close(restore);
  const { revealMenu, modalIn, modalOut } = panelState.overlays;
  function picker(trigger, menu) {
    let menuOpen = false;
    function sizeMenu() {
      const r = trigger.getBoundingClientRect();
      const limit = innerHeight;
      menu.style.maxHeight = Math.max(64, limit - r.bottom - 18) + 'px';
    }
    function showMenu(pos = 'active') {
      if (menuOpen) return;
      hideMenu(false);
      openPicker = control;
      menuOpen = true;
      menu.hidden = false;
      menu.inert = false;
      trigger.setAttribute('aria-expanded', 'true');
      sizeMenu();
      if (menu === originMenu) refreshOrigins();
      const items = Array.from(menu.querySelectorAll('button'));
      const sel =
        pos === 'first'
          ? items[0]
          : pos === 'last'
            ? items.at(-1)
            : menu.querySelector('[aria-checked=true]') || items[0];
      focusOn(sel);
      sel.scrollIntoView({ block: 'nearest' });
      revealMenu(menu, true);
    }
    function close(restore = true) {
      if (!menuOpen) return;
      menuOpen = false;
      if (openPicker === control) openPicker = null;
      trigger.setAttribute('aria-expanded', 'false');
      if (restore) focusOn(trigger);
      menu.inert = true;
      const a = revealMenu(menu, false);
      finish(a, () => {
        if (!menuOpen) menu.hidden = true;
      });
    }
    trigger.onclick = () => (menuOpen ? close() : showMenu());
    trigger.onkeydown = (e) => {
      if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        showMenu(e.key === 'ArrowDown' ? 'first' : 'last');
      }
    };
    menu.onkeydown = (e) => {
      const a = Array.from(menu.querySelectorAll('button')),
        i = a.indexOf(document.activeElement);
      if (e.key === 'Tab') {
        close();
        return;
      }
      const key = {
        ArrowDown: (i + 1) % a.length,
        ArrowUp: (i + a.length - 1) % a.length,
        Home: 0,
        End: a.length - 1,
      }[e.key];
      if (key !== undefined) {
        e.preventDefault();
        a[key].focus();
      }
    };
    const control = { close, sizeMenu, root: trigger.parentElement };
  }

  picker($('#scope'), $('#scopeMenu'));
  picker($('#sortOffers'), $('#sortMenu'));
  picker(originButton, originMenu);
  panelState.lifetime.listen(document, 'keydown', (e) => {
    if (
      e.defaultPrevented ||
      e.target.matches('.living select') ||
      e.key !== 'Escape' ||
      $('dialog[open]')
    )
      return;
    if (panelState.preference) return;
    if (panelState.menu.pagesButton.getAttribute('aria-expanded') === 'true') {
      e.preventDefault();
      panelState.menu.closePages();
    } else if (panelState.rail.techAnchor) {
      e.preventDefault();
      hideTech();
    } else if (openPicker) {
      e.preventDefault();
      hideMenu();
    } else if ($('#toggleVote[aria-expanded=true]') && panelState.session.active >= 0) {
      e.preventDefault();
      showVote(false);
    } else if (panelState.session.expanded) {
      e.preventDefault();
      expandDetail(false);
    } else if (panelState.session.active >= 0) {
      e.preventDefault();
      closeDetail();
    }
  });
  panelState.lifetime.listen(document, 'pointerdown', (e) => {
    if (openPicker && !openPicker.root.contains(e.target)) hideMenu(false);
  });
  panelState.lifetime.listen(document, 'focusin', (e) => {
    if (openPicker && !openPicker.root.contains(e.target)) hideMenu(false);
  });
  panelState.lifetime.listen(document, 'click', (e) => {
    const el = e.target.closest('button');
    if (!el) return;
    const d = el.dataset;
    if (el.id === 'toggleVote') {
      showVote(el.getAttribute('aria-expanded') !== 'true');
      return;
    }
    if (el.id === 'salaryOnly') {
      panelState.session.salaryOnly = !panelState.session.salaryOnly;
      if (onBoard()) setFilter(panelState.session.filter);
      else if (panelState.session.page === 'find') {
        if (panelState.session.active >= 0 && !hasPay(jobs[panelState.session.active]))
          closeDetail(false);
        stream.scrollTop = 0;
        panelState.navigation.renderStream(true);
        measure();
        announce(stream.getAttribute('aria-label'));
      }
      focusOn(el);
      return;
    }
    if ('sort' in d) {
      hideMenu();
      if (panelState.session.sortMode === d.sort) return;
      panelState.session.sortMode = d.sort;
      hideTech(true);
      clearPassage();
      list.scrollTop = 0;
      renderList(true, panelState.session.active >= 0);
      if (panelState.session.active >= 0)
        card(panelState.session.active).scrollIntoView({ block: 'nearest' });
      panelState.session.savedScroll = list.scrollTop;
      measure();
      announce($('#sortOffers').dataset.tip);
      return;
    }
    if ('scope' in d) {
      selectScope(d.scope);
      return;
    }
    if ('origin' in d) {
      hideMenu();
      setOrigin(d.origin);
      return;
    }
    if (d.action === 'onlyRead') {
      setFilter('read');
      focusOn($('[data-filter=read]'));
      return;
    }
    if (d.action === 'all') {
      panelState.search.phrase[panelState.session.page] = '';
      panelState.search.syncQuery();
      panelState.session.salaryOnly = false;
      panelState.facets.regime = 'all';
      originFilters[panelState.session.page] = 'all';
      setFilter('all');
      focusOn($('[data-filter=all]'));
      return;
    }
    if ('unread' in d) {
      markUnread(Number(d.unread), el);
      return;
    }
    if ('fav' in d) {
      toggleFavorite(Number(d.fav), el);
      return;
    }
    if ('open' in d) {
      sheet.inert = false;
      openDetail(Number(d.open), el);
      return;
    }
    if (panelState.session.expanded && (el.id === 'back' || el.id === 'close')) {
      expandDetail(false);
      return;
    }
    if (d.action) go(d.action);
  });
  function resetWorkspace() {
    panelState.drafts.editing = null;
    if (panelState.session.active >= 0) closeDetail(false);
    records.forEach((r, i) => {
      delete r.readAt;
      delete r.savedAt;
      Object.assign(r, defaults(jobs[i]));
    });
    panelState.session.sortMode = 'date';
    panelState.session.salaryOnly = false;
    panelState.facets.regime = panelState.facets.reason = 'all';
    panelState.search.phrase.inbox = panelState.search.phrase.find = '';
    panelState.search.syncQuery();
    for (const k in originFilters) originFilters[k] = 'all';
    for (const k in boardFilters) {
      boardFilters[k] = 'unread';
    }
    Object.assign(panelState.navigation.facet, { find: 'new', log: 'all' });
    for (const k in panelState.navigation.facet)
      panelState.navigation.subTabs[k].update(panelState.navigation.facet[k], false);
    panelState.navigation.resetPositions();
    panelState.session.filter = 'unread';
    save();
  }
  // O limite da janela é estável. O vidro de cada vaga mantém o mesmo fundo
  // durante o gesto, sem medir nem mascarar cartões individuais ao deslocar.
  const edgeVeil = $('#edgeVeil');
  function fadeEdge(rail = onBoard() ? list : stream) {
    if (rail.hidden || !rail.clientHeight) return;
    const h = rail.clientHeight,
      y = Math.max(0, rail.scrollTop),
      rest = Math.max(0, rail.scrollHeight - h - y);
    if (rail === stream && panelState.session.page !== 'find') {
      edgeVeil.hidden = true;
      if (panelState.session.page === 'log') {
        const top = Math.min(24, Math.ceil(y)),
          bottom = Math.min(24, Math.ceil(rest));
        if (rail.dataset.edges !== top + '/' + bottom) {
          rail.dataset.edges = top + '/' + bottom;
          rail.style.setProperty('--log-start', top + 'px');
          rail.style.setProperty('--log-end', bottom + 'px');
        }
      }
      return;
    }
    const mobile = small.matches && rail === list;
    edgeVeil.hidden = !mobile && y + rest < 1;
    if (edgeVeil.hidden) return;
    const w = rail.clientWidth;
    const key = [rail.offsetLeft, rail.offsetTop, w, h].join('/');
    if (edgeVeil.dataset.rect !== key) {
      edgeVeil.dataset.rect = key;
      Object.assign(edgeVeil.style, {
        left: rail.offsetLeft + 'px',
        top: rail.offsetTop + 'px',
        width: w + 'px',
        height: h + 'px',
      });
    }
    const size = Math.max(20, Math.min(42, Math.round(h * 0.062)));
    const start = mobile ? 16 + Math.min(28, Math.ceil(y)) : Math.min(size, Math.ceil(y));
    const end = Math.min(size, Math.ceil(rest));
    const bands = start + '/' + end + (mobile ? '/mobile' : '');
    if (edgeVeil.dataset.bands !== bands) {
      edgeVeil.dataset.bands = bands;
      edgeVeil.style.setProperty('--cap', mobile ? '54px' : '0px');
      edgeVeil.style.setProperty('--first', start + 'px');
      edgeVeil.style.setProperty('--last', end + 'px');
    }
  }
  for (const rail of [list, stream]) {
    function settle() {
      rail.classList.remove('moving');
    }
    rail.addEventListener(
      'scroll',
      () => {
        fadeEdge(rail);
        rail.classList.toggle('moving', !small.matches && rail.matches(':hover'));
      },
      { passive: true },
    );
    rail.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) settle();
      },
      { passive: true, capture: true },
    );
    rail.addEventListener('pointerleave', settle);
    rail.addEventListener('pointerdown', settle, { passive: true });
  }
  function measure() {
    const app = $('#app');
    // Os filtros ficam fora da janela de deslocamento nas duas vistas.
    const nav = $('.filters'),
      station = small.matches ? $('.headline') : $('#listpane');
    if (nav.parentElement !== station)
      station.insertBefore(nav, small.matches ? null : $('#listWindow'));
    app.style.setProperty('--mobile-top', $('#top').offsetHeight + 'px');
    panelState.segments.inboxSegments.resize();
    if (panelState.session.page === 'tasks') panelState.navigation.lanes.resize();
    openPicker?.sizeMenu();
    layoutDetail();
    panelState.header.measureIntro();
    if (scoreNotes.open) placeEstimate();
    if (voteOptions.open) placeVote();
    fadeEdge();
  }
  panelState.lifetime.listen(small, 'change', () => {
    measure();
    if (panelState.session.active >= 0 && !panelState.preference && !$('dialog[open]'))
      focusOn($('#detailTitle'));
  });
  panelState.lifetime.listen(window, 'resize', measure);
  panelState.lifetime.resize(measure).observe($('#top'));
  panelState.lifetime.resize(measure).observe($('#listWindow'));
  for (const rail of [list, stream]) panelState.lifetime.resize(() => fadeEdge(rail)).observe(rail);
  panelState.lifetime.resize(measureDock).observe($('#decisionDock'));

  return { hideMenu, refreshOrigins, fadeEdge, measure, modalIn, modalOut, resetWorkspace };
}
