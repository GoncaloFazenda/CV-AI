import { normalizeSearch, queryTokens, searchIndex, containsTerms } from '../offer-search';

export function bindSearch(panelState) {
  const { $, list, announce, stop, reduced, motion, finish, focusOn, icon } = panelState.dom;
  const { jobs } = panelState.catalog;
  const { onBoard, count, stream, visible, card } = panelState.session;
  const { clearPassage } = panelState.decisions;
  const { hideTech, renderList, setFilter } = panelState.rail;
  const { closeDetail } = panelState.detail;
  const { measure, hideMenu } = panelState.filters;
  const { techText } = panelState.technology;
  const { logo } = panelState.match;

  /* Filtrar apenas o catálogo local, sem guardar a pesquisa. */
  const searchInput = $('#offerQuery'),
    clearQuery = $('#clearQuery');
  const phrase = { inbox: '', find: '' };
  const indexText = jobs.map(searchIndex);
  // O campo é um rascunho. Só a consulta confirmada participa nos filtros da página.
  let words = [];
  function syncQuery() {
    const value = phrase[panelState.session.page] || '';
    if (searchInput.value !== value) searchInput.value = value;
    words = queryTokens(value);
    searchBox.classList.toggle('hasText', !!value);
    searchBox.classList.toggle('applied', !!words.length);
    const label = words.length ? 'Editar pesquisa · ' + value : 'Pesquisar vagas';
    queryToggle.setAttribute('aria-label', label);
    queryToggle.dataset.tip = words.length ? label : label + ' (/)';
  }
  function searchMatches(i, tokens = words) {
    return containsTerms(indexText[i], tokens);
  }
  function runQuery(text, animate = true) {
    if (panelState.session.page !== 'find' && !onBoard()) return;
    clearPassage();
    hideTech(true);
    phrase[panelState.session.page] = text;
    syncQuery();
    if (panelState.session.active >= 0 && !searchMatches(panelState.session.active))
      closeDetail(false);
    if (onBoard()) {
      list.scrollTop = panelState.session.savedScroll = 0;
      renderList(animate, panelState.session.filter === 'unread' && panelState.session.active >= 0);
      announce(
        count(panelState.session.filter) === 1
          ? '1 vaga encontrada.'
          : count(panelState.session.filter) + ' vagas encontradas.',
      );
    } else {
      stream.scrollTop = 0;
      panelState.navigation.renderStream(animate);
      announce(stream.getAttribute('aria-label'));
    }
    measure();
  }
  const searchBox = $('.queryBox'),
    queryPanel = $('#queryPreview'),
    optionsBox = $('#queryResults');
  let queryCursor = -1;
  const queryTotal = $('#queryTotal'),
    queryToggle = $('#openQuery');
  const queryEase = 'cubic-bezier(.2,.78,.2,1)';
  let previewSizeMotion;
  function clearQueryCursor() {
    queryCursor = -1;
    searchInput.removeAttribute('aria-activedescendant');
    optionsBox.querySelector('[aria-selected=true]')?.setAttribute('aria-selected', 'false');
  }
  function closePreview() {
    clearQueryCursor();
    searchInput.setAttribute('aria-expanded', 'false');
    if (queryPanel.hidden || queryPanel.inert) return;
    queryPanel.inert = true;
    const done = () => {
      if (!queryPanel.inert) return;
      queryPanel.hidden = true;
      previewSizeMotion?.cancel();
      stop(queryPanel);
      optionsBox.replaceChildren();
    };
    if (reduced.matches || searchBox.hidden) {
      done();
      return;
    }
    const a = motion(
      queryPanel,
      [
        {
          opacity: getComputedStyle(queryPanel).opacity,
          clipPath:
            getComputedStyle(queryPanel).clipPath === 'none'
              ? 'inset(-50px round 26px)'
              : getComputedStyle(queryPanel).clipPath,
        },
        { opacity: 0, clipPath: 'inset(0 13% 38% 2% round 24px)' },
      ],
      155,
      'cubic-bezier(.36,.03,.48,1)',
      'forwards',
    );
    finish(a, done);
  }
  function hideSearch(restore = false) {
    closePreview();
    searchBox.classList.remove('editing');
    syncQuery();
    queryToggle.setAttribute('aria-expanded', 'false');
    if (restore) focusOn(queryToggle);
  }
  function submitQuery() {
    const value = searchInput.value.trim();
    if (value !== phrase[panelState.session.page]) runQuery(queryTokens(value).length ? value : '');
    hideSearch(true);
  }
  function positionSearch() {
    const r = searchBox.getBoundingClientRect(),
      edge = 12;
    const vv = window.visualViewport,
      bottom = vv ? vv.offsetTop + vv.height : innerHeight;
    const w = Math.min(436, innerWidth - edge * 2);
    searchBox.style.setProperty(
      '--queryRoom',
      Math.max(r.width, Math.min(338, innerWidth - r.left - edge)) + 'px',
    );
    queryPanel.style.left = Math.max(edge, Math.min(r.left, innerWidth - w - edge)) - r.left + 'px';
    queryPanel.style.width = w + 'px';
    queryPanel.style.maxHeight = Math.max(96, Math.floor(bottom - r.bottom - 22)) + 'px';
  }
  function previewEdges() {
    const y = optionsBox.scrollTop;
    optionsBox.classList.toggle('moreAbove', y > 1);
    optionsBox.classList.toggle(
      'moreBelow',
      optionsBox.scrollHeight - optionsBox.clientHeight - y > 1,
    );
  }
  optionsBox.addEventListener('scroll', previewEdges, { passive: true });
  panelState.lifetime.resize(previewEdges).observe(optionsBox);
  // Posicionar o realce sobre o texto original, preservando espaços e acentos.
  function searchLabel(label, tokens) {
    const indices = [],
      letters = Array.from(label);
    let normalized = '';
    letters.forEach((c, i) => {
      const part = normalizeSearch(c);
      normalized += part;
      for (let n = 0; n < part.length; n++) indices.push(i);
    });
    const marked = new Set();
    for (const token of tokens) {
      const from = normalized.indexOf(token);
      if (from < 0) continue;
      for (let j = indices[from]; j <= indices[from + token.length - 1]; j++) marked.add(j);
    }
    let out = '',
      activeMark = false;
    for (let i = 0; i < letters.length; i++) {
      if (activeMark !== marked.has(i)) {
        activeMark = !activeMark;
        out += activeMark ? '<mark>' : '</mark>';
      }
      out += techText(letters[i]);
    }
    return out + (activeMark ? '</mark>' : '');
  }
  function updateOption(opt, id, seen, tokens) {
    const created = !opt;
    if (created) {
      opt = document.createElement('div');
      opt.id = 'suggestion-' + id;
      opt.setAttribute('role', 'option');
      opt.setAttribute('aria-selected', 'false');
      opt.dataset.result = id;
      opt.innerHTML =
        (id === 'read' ? icon('read') : logo(id)) +
        '<span class="queryCaption"></span>' +
        icon('right');
    }
    const caption = opt.querySelector('.queryCaption');
    let html;
    if (id === 'read') html = '<b>Ver nas lidas (' + seen + ')</b>';
    else {
      const j = jobs[id],
        names = normalizeSearch(j.title + ' ' + j.company);
      const tech = j.tech.find((t) =>
        tokens.some((token) => !names.includes(token) && normalizeSearch(t).includes(token)),
      );
      html =
        '<b>' +
        searchLabel(j.title, tokens) +
        '</b><small>' +
        searchLabel(j.company, tokens) +
        (tech ? ' · ' + searchLabel(tech, tokens) : '') +
        '</small>';
    }
    if (caption.innerHTML !== html) caption.innerHTML = html;
    return opt;
  }
  function suggest() {
    const draft = queryTokens(searchInput.value);
    if (!draft.length || !searchBox.classList.contains('editing')) {
      closePreview();
      return;
    }
    const ids = onBoard() ? visible(draft) : panelState.navigation.triageIds(draft);
    const max = ids.slice(0, 5),
      n = ids.length;
    const seen =
      !n && onBoard() && panelState.session.filter === 'unread' ? count('read', draft) : 0;
    if (seen) max.push('read');
    const entering = queryPanel.hidden || queryPanel.inert;
    const former = entering ? 0 : queryPanel.getBoundingClientRect().height;
    const prior = new Map(
      Array.from(optionsBox.children, (o) => [
        o.dataset.result,
        { el: o, y: o.getBoundingClientRect().top },
      ]),
    );
    if (entering) stop(queryPanel);
    previewSizeMotion?.cancel();
    clearQueryCursor();
    optionsBox.dataset.keyboard = '';
    const total = !n
      ? seen
        ? 'Sem resultados por ler'
        : 'Sem resultados nesta vista'
      : n === 1
        ? '1 vaga'
        : (n > max.length ? max.length + ' de ' : '') + n + ' vagas';
    if (queryTotal.textContent !== total) {
      queryTotal.textContent = total;
      motion(
        queryTotal,
        [
          { opacity: 0.55, transform: 'translateY(2px)' },
          { opacity: 1, transform: 'none' },
        ],
        145,
        queryEase,
      );
    }
    queryPanel.classList.toggle('noResults', !max.length);
    const tokens = draft.filter((t) => t.length >= 2);
    const rows = max.map((id) => updateOption(prior.get(String(id))?.el, id, seen, tokens));
    for (const { el } of prior.values()) if (!rows.includes(el)) el.remove();
    rows.forEach((row, i) => {
      if (optionsBox.children[i] !== row)
        optionsBox.insertBefore(row, optionsBox.children[i] || null);
    });
    queryPanel.hidden = false;
    queryPanel.inert = false;
    positionSearch();
    optionsBox.scrollTop = 0;
    searchInput.setAttribute('aria-expanded', 'true');
    if (!reduced.matches) {
      const next = queryPanel.getBoundingClientRect().height;
      if (entering) {
        motion(
          queryPanel,
          [
            { opacity: 0.22, clipPath: 'inset(0 28% 58% 0 round 24px)' },
            { opacity: 1, clipPath: 'inset(-8px -12px -14px -9px round 28px)', offset: 0.67 },
            { opacity: 1, clipPath: 'inset(-55px round 27px)' },
          ],
          292,
          'cubic-bezier(.18,.84,.27,1)',
        );
      } else if (Math.abs(former - next) > 0.5) {
        previewSizeMotion = queryPanel.animate(
          [{ height: former + 'px' }, { height: next + 'px' }],
          { duration: 218, easing: queryEase },
        );
      }
      const settled = rows.map((o) => o.getBoundingClientRect().top);
      rows.forEach((row, i) => {
        const old = prior.get(row.dataset.result);
        if (!entering && old) {
          if (Math.abs(old.y - settled[i]) < 0.75) return;
          stop(row);
          const dy = Math.max(-28, Math.min(28, old.y - row.getBoundingClientRect().top));
          motion(
            row,
            [
              { transform: 'translateY(' + dy + 'px)', opacity: 0.78 },
              { transform: 'none', opacity: 1 },
            ],
            215,
            queryEase,
          );
        } else {
          const a = motion(
            row,
            [
              { transform: 'translateY(6px)', opacity: 0 },
              { transform: 'translateY(-.45px)', opacity: 1, offset: 0.81 },
              { transform: 'none', opacity: 1 },
            ],
            entering ? 240 : 196,
            queryEase,
            'backwards',
          );
          a?.effect.updateTiming({ delay: (entering ? 24 : 12) * i });
        }
      });
    }
    previewEdges();
  }
  function beginSearch() {
    if (searchBox.hidden || searchBox.classList.contains('editing')) return;
    hideMenu(false);
    hideTech(true);
    positionSearch();
    searchBox.classList.add('editing');
    queryToggle.setAttribute('aria-expanded', 'true');
    queryToggle.setAttribute('aria-label', 'Aplicar pesquisa');
    queryToggle.dataset.tip = 'Aplicar pesquisa (Enter)';
    focusOn(searchInput);
    suggest();
  }
  function acceptResult(item) {
    if (!item) return;
    const id = item.dataset.result;
    const term = searchInput.value.trim();
    hideSearch(false);
    if (id === 'read') {
      runQuery(term, false);
      setFilter('read');
      focusOn($('[data-filter=read]'));
      return;
    }
    const i = Number(id);
    // A escolha abre a vaga. Mantém o filtro anterior se a vaga ainda estiver nessa lista.
    if (!searchMatches(i)) runQuery('', false);
    const el = onBoard()
      ? card(i).querySelector('.pick')
      : stream.querySelector('[data-job="' + i + '"]');
    if (!el) return;
    el.scrollIntoView({ block: 'nearest' });
    el.click();
    if (panelState.session.active === i) focusOn($('#detailTitle'));
  }
  queryToggle.onclick = () => {
    if (searchBox.classList.contains('editing')) submitQuery();
    else {
      beginSearch();
      searchInput.select();
    }
  };
  searchInput.addEventListener('focus', beginSearch);
  function previewDraft() {
    searchBox.classList.toggle('hasText', !!searchInput.value);
    suggest();
  }
  searchInput.addEventListener('input', previewDraft);
  clearQuery.onclick = () => {
    if (
      searchBox.classList.contains('editing') &&
      searchInput.value !== phrase[panelState.session.page]
    ) {
      searchInput.value = '';
      previewDraft();
      focusOn(searchInput);
    } else {
      runQuery('');
      hideSearch(true);
    }
  };
  optionsBox.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') e.preventDefault();
  });
  optionsBox.addEventListener('pointermove', (e) => {
    if (
      e.pointerType === 'mouse' &&
      (e.movementX || e.movementY) &&
      optionsBox.hasAttribute('data-keyboard')
    ) {
      delete optionsBox.dataset.keyboard;
      clearQueryCursor();
    }
  });
  optionsBox.onclick = (e) => acceptResult(e.target.closest('[data-result]'));
  searchBox.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'Escape') {
      e.stopPropagation();
      e.preventDefault();
      hideSearch(true);
      return;
    }
    if (e.target !== searchInput) return;
    const results = Array.from(optionsBox.children);
    if (e.key === 'Enter') {
      e.preventDefault();
      if (queryCursor >= 0) {
        acceptResult(results[queryCursor]);
        return;
      }
      submitQuery();
    } else if (
      ['ArrowDown', 'ArrowUp'].includes(e.key) &&
      !queryPanel.hidden &&
      !queryPanel.inert &&
      results.length
    ) {
      e.preventDefault();
      optionsBox.dataset.keyboard = '';
      queryCursor =
        queryCursor < 0
          ? e.key === 'ArrowDown'
            ? 0
            : results.length - 1
          : (queryCursor + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
      results.forEach((r, n) => r.setAttribute('aria-selected', String(n === queryCursor)));
      searchInput.setAttribute('aria-activedescendant', results[queryCursor].id);
      previewSizeMotion?.cancel();
      results[queryCursor].scrollIntoView({ block: 'nearest' });
    }
  });
  function leaveSearch(e) {
    if (searchBox.classList.contains('editing') && !searchBox.contains(e.target)) hideSearch(false);
  }
  panelState.lifetime.listen(document, 'pointerdown', leaveSearch, true);
  panelState.lifetime.listen(document, 'focusin', leaveSearch);
  for (const v of [window, window.visualViewport])
    panelState.lifetime.listen(v, 'resize', () => {
      if (searchBox.classList.contains('editing')) positionSearch();
    });
  panelState.lifetime.listen(document, 'keydown', (e) => {
    if (
      e.key === '/' &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !e.target.closest('input,textarea,select,dialog,[contenteditable]') &&
      queryToggle.getClientRects().length &&
      !queryToggle.closest('[inert]') &&
      !$('dialog[open]')
    ) {
      e.preventDefault();
      beginSearch();
      searchInput.select();
    }
  });

  return {
    get words() {
      return words;
    },
    set words(value) {
      words = value;
    },
    searchMatches,
    phrase,
    syncQuery,
    hideSearch,
  };
}
