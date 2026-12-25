export function bindSwipe(panelState) {
  const { stop, body, small, motion, $, reduced, focusOn, sheet } = panelState.dom;
  const { go } = panelState.detail;
  const { jobs } = panelState.catalog;
  const { offerFacts } = panelState.facts;

  // Uma única posição por separador durante a visita à ficha. Só o gesto
  // horizontal no conteúdo muda de vista. O deslocamento vertical continua nativo.
  let phoneReading = {};
  function resetPhoneReading() {
    phoneReading = {};
    stop(body);
    body.style.translate = '';
  }
  function phoneTechnologyRow() {
    const row = body.querySelector('.techLabels');
    if (!row) return;
    const old = row.querySelector('.techSwitch');
    if (!small.matches) {
      old?.remove();
      row.querySelectorAll('.extraTech').forEach((t) => t.classList.remove('extraTech'));
      return;
    }
    if (old && old.dataset.width === String(row.clientWidth)) return;
    old?.remove();
    const chips = Array.from(row.children);
    chips.forEach((t) => t.classList.remove('extraTech'));
    if (chips.length < 2 || row.scrollHeight <= 46) return;
    const item = document.createElement('li');
    item.className = 'techSwitch';
    item.innerHTML =
      '<button type="button" aria-expanded="false"><span>+' + chips.length + '</span></button>';
    row.appendChild(item);
    const control = item.firstElementChild;
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    let space = row.getBoundingClientRect().width - control.getBoundingClientRect().width - 1,
      n = 0;
    for (const chip of chips) {
      space -= chip.getBoundingClientRect().width + gap;
      if (space < 0) break;
      n++;
    }
    n = Math.max(1, n);
    if (n >= chips.length) {
      item.remove();
      return;
    }
    item.dataset.width = String(row.clientWidth);
    function paint() {
      const open = !!phoneReading.allTech;
      for (const chip of chips.slice(n)) chip.classList.toggle('extraTech', !open);
      control.setAttribute('aria-expanded', String(open));
      control.setAttribute(
        'aria-label',
        open ? 'Recolher tecnologias' : 'Mostrar mais ' + (chips.length - n) + ' tecnologias',
      );
      control.firstChild.textContent = open ? 'Ver menos' : '+' + (chips.length - n);
    }
    control.onclick = () => {
      phoneReading.allTech = !phoneReading.allTech;
      paint();
      if (phoneReading.allTech) motion(row, [{ opacity: 0.79 }, { opacity: 1 }], 160);
      control.scrollIntoView({ block: 'nearest' });
    };
    paint();
  }
  function selectDetailView(next) {
    if (panelState.session.view === next && panelState.drafts.eventFocus === null) {
      if (panelState.drafts.inspection) panelState.drafts.returnToCurrent();
      return;
    }
    const before = panelState.session.view;
    if (small.matches) {
      phoneReading[panelState.session.view] = body.scrollTop;
    }
    go(next);
    if (small.matches && panelState.session.view === next) {
      // O relatório mantém a cidade e as secções abertas entre as vistas.
      body.scrollTop = phoneReading[next] || 0;
      scrollContext();
      if (before !== next && !reduced.matches) {
        stop($('#content'));
        motion(
          body,
          [
            {
              translate:
                (next === 'job' ? -1 : 1) * Math.min(68, body.clientWidth * 0.145) + 'px 0',
              opacity: 0.67,
            },
            { translate: '0px 0', opacity: 1 },
          ],
          276,
          'cubic-bezier(.16,.86,.27,1)',
        );
      }
    }
    focusOn(panelState.drafts.viewTabs.querySelector('[aria-pressed=true]'));
  }
  (() => {
    let swipe;
    function release(animate = true) {
      swipe = null;
      const x = body.style.translate;
      body.style.translate = '';
      if (x && animate) motion(body, [{ translate: x }, { translate: '0px 0' }], 194);
    }
    body.addEventListener(
      'pointerdown',
      (e) => {
        release();
        if (
          !small.matches ||
          e.pointerType !== 'touch' ||
          !e.isPrimary ||
          panelState.session.active < 0 ||
          panelState.drafts.viewTabs.hidden ||
          e.clientX < 22 ||
          innerWidth - e.clientX < 22 ||
          !getSelection().isCollapsed ||
          e.target.closest(
            'input,textarea,select,button,a,summary,label,[contenteditable],[role=slider],.scroller:not(#detailBody)',
          )
        )
          return;
        swipe = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          t: e.timeStamp,
          active: panelState.session.active,
          view: panelState.session.view,
        };
      },
      { passive: true },
    );
    body.addEventListener(
      'pointermove',
      (e) => {
        const s = swipe;
        if (!s || e.pointerId !== s.id) return;
        const dx = e.clientX - s.x,
          dy = e.clientY - s.y;
        if (!s.locked) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 12) return;
          if (Math.abs(dx) < 1.6 * Math.abs(dy) || !getSelection().isCollapsed) return release();
          s.locked = true;
          body.setPointerCapture(s.id);
          stop(body);
        }
        const valid = s.view === 'job' ? dx < 0 : dx > 0;
        if (!reduced.matches)
          body.style.translate = (valid ? 94 : 15) * Math.tanh(dx / 172) + 'px 0';
      },
      { passive: true },
    );
    // Não deixar o navegador iniciar inércia horizontal e consumir o toque
    // seguinte. Cancelar apenas o gesto já identificado, nunca o scroll vertical.
    body.addEventListener(
      'touchmove',
      (e) => {
        if (swipe?.locked && e.cancelable && e.touches.length === 1) e.preventDefault();
      },
      { passive: false },
    );
    body.addEventListener('pointercancel', () => release());
    body.addEventListener('pointerup', (e) => {
      const s = swipe;
      if (
        !s?.locked ||
        s.id !== e.pointerId ||
        s.active !== panelState.session.active ||
        s.view !== panelState.session.view ||
        panelState.drafts.viewTabs.hidden ||
        !small.matches
      )
        return release();
      const dx = e.clientX - s.x,
        dy = e.clientY - s.y;
      const limit = Math.min(108, Math.max(52, body.clientWidth * 0.18));
      if (
        (panelState.session.view === 'job' ? dx >= 0 : dx <= 0) ||
        Math.abs(dx) < 1.45 * Math.abs(dy) ||
        (Math.abs(dx) < limit && (Math.abs(dx) < 41 || Math.abs(dx) < (e.timeStamp - s.t) * 0.53))
      )
        return release();
      release(false);
      selectDetailView(panelState.session.view === 'job' ? 'track' : 'job');
    });
    panelState.lifetime.listen(small, 'change', () => release(false));
  })();

  // Resumo exclusivamente visual. O título e os valores acessíveis pertencem à ficha.
  const readingContext = $('#readingContext');
  let contextStart = null,
    contextProgress = -1,
    termStart = 0,
    termProgress = -1;
  function layoutContext() {
    contextStart = null;
    contextProgress = termProgress = -1;
    if (!small.matches || panelState.session.active < 0 || sheet.hidden) {
      sheet.style.removeProperty('--context-progress');
      sheet.style.removeProperty('--term-progress');
      return;
    }
    const j = jobs[panelState.session.active],
      { pay, mode } = offerFacts.get(j);
    const fields = readingContext.querySelectorAll('strong,span');
    fields[0].textContent = j.title;
    fields[1].textContent = j.company;
    fields[2].textContent = pay ? pay.amount : mode[0];
    const unit = pay?.name.replace(/^(Salário|Valor)\s*/, '') || '';
    fields[3].textContent = pay
      ? pay.note === 'Inclui variável'
        ? 'Anual · inclui variável'
        : pay.note === 'Base e subsídios'
          ? 'Mensal · total'
          : pay.note === 'Moeda e período por confirmar'
            ? 'Moeda e período incertos'
            : pay.note || unit.charAt(0).toUpperCase() + unit.slice(1)
      : '';
    // offsetTop ignora o movimento de entrada, ao contrário da caixa transformada.
    const bottom = (el) => {
      let edge = el.offsetHeight;
      for (let n = el; n && n !== body; n = n.offsetParent) edge += n.offsetTop;
      return edge;
    };
    contextStart = Math.max(15, bottom($('#detailTitle')) - 32);
    const term = $('#jobTerms .payGroup') || $('#jobTerms .modeGroup');
    termStart = term
      ? Math.max(contextStart, bottom(term) - readingContext.offsetHeight - 3)
      : contextStart;
    scrollContext();
  }
  function scrollContext() {
    if (contextStart === null || panelState.session.active < 0) return;
    const y = body.scrollTop;
    const phase = (start, duration) => {
      const t = Math.max(0, Math.min(1, (y - start) / duration));
      return reduced.matches ? Number(t >= 0.5) : t * t * (3 - 2 * t);
    };
    const next = phase(contextStart, 32),
      terms = phase(termStart, 19);
    if (next !== contextProgress) {
      contextProgress = next;
      sheet.style.setProperty('--context-progress', String(next));
    }
    if (terms !== termProgress) {
      termProgress = terms;
      sheet.style.setProperty('--term-progress', String(terms));
    }
  }

  return { resetPhoneReading, layoutContext, phoneTechnologyRow, scrollContext, selectDetailView };
}
