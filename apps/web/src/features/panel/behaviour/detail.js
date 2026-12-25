export function bindDetail(panelState) {
  const {
    $,
    small,
    home,
    sheet,
    body,
    icon,
    stop,
    focusOn,
    motion,
    announce,
    btn,
    reduced,
    list,
    finish,
    ease,
  } = panelState.dom;
  const { isOverlay } = panelState.facets;
  const { jobs } = panelState.catalog;
  const { idx, records, status, onBoard, save, card, labels, stream, boardOrder, visible } =
    panelState.session;
  const { overviewFacts, originalLink, offerFacts, jobSummary, extraSource, postDay } =
    panelState.facts;
  const { fitPanel, ratingDisclosure, voteOptions, hideVoteNow, logo, observeGauge } =
    panelState.match;
  const { techSection } = panelState.technology;
  const { reports } = panelState;
  for (const root of [list, stream]) {
    panelState.lifetime.listen(
      root,
      'pointerdown',
      (event) => {
        if (event.target.closest('.pick,[data-job]:not([data-erase])')) reports.warm();
      },
      { passive: true },
    );
  }
  const {
    browseActions,
    cancelDeparture,
    clearReceipt,
    leavingUnread,
    finishPassage,
    releaseOverlay,
    fromBox,
    decideMotion,
    advanceOffer,
  } = panelState.decisions;
  const { hideTech, visualFrame, renderList, setFilter } = panelState.rail;

  /* Abrir uma vaga nunca substitui a lista. A posição é restaurada antes do foco. */
  function moveIdentity() {
    const identity = $('#identity');
    let state = identity.querySelector('.phoneState');
    if (small.matches && panelState.session.view === 'job' && !panelState.drafts.viewTabs.hidden) {
      if (!state) {
        state = document.createElement('span');
        state.className = 'phoneState';
        identity.append(state);
      }
      state.textContent = $('.detailState').textContent.trim();
    } else state?.remove();
    if (small.matches && identity.parentElement !== $('#jobHead')) $('#jobHead').prepend(identity);
    if (!small.matches && identity.parentElement !== $('#detailBar'))
      $('#detailBar').insertBefore(identity, $('.detailState'));
  }
  function layoutDetail() {
    const phone =
      small.matches &&
      panelState.session.active >= 0 &&
      !$('#app').classList.contains('showSources');
    $('#top').inert =
      phone || panelState.session.expanded || (panelState.session.active >= 0 && isOverlay());
    $('#listpane').inert = $('#top').inert;
    home.inert = panelState.session.active >= 0;
    const environment = $('.environment');
    const mark = phone ? $('#identity') : $('.identity');
    if (environment && environment.parentElement !== mark) mark.append(environment);
    if (panelState.session.active >= 0) {
      moveIdentity();
      const bar = $('#detailBar'),
        wide = !small.matches && sheet.clientWidth >= 925;
      bar.classList.toggle('splitBar', wide && !panelState.drafts.viewTabs.hidden);
      sheet.classList.toggle('twoRows', !wide && !panelState.drafts.viewTabs.hidden);
      panelState.navigation.detailTabs.resize();
      measureDock();
    }
  }
  function measureDock() {
    if (sheet.hidden) return;
    const h = $('#decisionDock').offsetHeight;
    sheet.style.setProperty('--dock-edge', h + 'px');
    body.style.paddingBottom = h + 40 + 'px';
    body.style.scrollPaddingBottom = h + 40 + 'px';
  }
  const shade = $('#detailShade'),
    extra = $('#expandedInfo');
  function expandedContent() {
    const b = $('#enlarge');
    extra.hidden =
      !(panelState.session.expanded || isOverlay()) || panelState.session.view !== 'job';
    b.hidden = isOverlay() || panelState.session.view !== 'job';
    if (!b.hidden) {
      b.setAttribute('aria-expanded', String(panelState.session.expanded));
      b.dataset.tip = panelState.session.expanded ? 'Reduzir vaga' : 'Ampliar vaga';
      b.setAttribute('aria-label', b.dataset.tip);
      b.innerHTML = icon(panelState.session.expanded ? 'small' : 'full');
    }
    if (extra.hidden) return;
    const j = jobs[panelState.session.active];
    const next = panelState.drafts.nextStep(panelState.session.active).next;
    extra.replaceChildren();
    const section = (title, value, cls) => {
      if (!value) return;
      const block = document.createElement('section'),
        heading = document.createElement('h3'),
        text = document.createElement('p');
      block.className = cls;
      heading.textContent = title;
      text.textContent = value;
      block.append(heading, text);
      extra.append(block);
    };
    section('Próximo passo', next, 'nextStep');
    section('Sobre a empresa', j.about, 'context');
  }
  function setExpandLabels(show) {
    $('#close').setAttribute('aria-label', show ? 'Fechar vista ampliada' : 'Fechar detalhe');
    $('#close').dataset.tip = $('#close').getAttribute('aria-label') + ' (Esc)';
    $('#back').setAttribute('aria-label', show ? 'Voltar à vaga' : 'Voltar à lista');
  }
  function expandDetail(show, restore = true) {
    if (panelState.session.active < 0 || panelState.session.expanded === show) return;
    const start = sheet.getBoundingClientRect();
    const button = $('#enlarge');
    if (show) {
      panelState.session.normalScroll = body.scrollTop;
      panelState.session.previousView = panelState.session.view;
    }
    panelState.session.expanded = show;
    setExpandLabels(show);
    stop(sheet);
    shade.hidden = !show;
    sheet.classList.toggle('expanded', show);
    if (show) {
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
    } else {
      sheet.removeAttribute('role');
      sheet.removeAttribute('aria-modal');
    }
    expandedContent();
    layoutDetail();
    panelState.header.measureIntro();
    body.scrollTop =
      show || panelState.session.view !== panelState.session.previousView
        ? 0
        : panelState.session.normalScroll;
    panelState.header.scrollIntro();
    if (restore) {
      focusOn(button || $('#detailTitle'));
      if (!small.matches) {
        const end = sheet.getBoundingClientRect();
        sheet.style.transformOrigin = 'center';
        const x = start.left + start.width / 2 - end.left - end.width / 2,
          y = start.top + start.height / 2 - end.top - end.height / 2;
        motion(
          sheet,
          [
            {
              transform:
                'translate(' +
                x +
                'px,' +
                y +
                'px) scale(' +
                start.width / end.width +
                ',' +
                start.height / end.height +
                ')',
            },
            { transform: 'none' },
          ],
          show ? 275 : 215,
        );
        if (show) motion(shade, [{ opacity: 0 }, { opacity: 1 }], 220);
      }
      if (show && !extra.hidden) {
        if (small.matches)
          body.scrollTop = Math.min(
            extra.offsetTop - parseFloat(getComputedStyle(body).scrollPaddingTop),
            body.scrollHeight - body.clientHeight,
          );
        motion(
          extra,
          [
            { opacity: 0.42, transform: 'translateY(4px)' },
            { opacity: 1, transform: 'none' },
          ],
          195,
        );
      }
      announce(
        show
          ? 'Vaga ampliada. ' + jobs[panelState.session.active].title + '.'
          : 'Vista normal. ' + jobs[panelState.session.active].title + '.',
      );
    }
  }
  shade.onclick = () => (isOverlay() ? closeDetail() : expandDetail(false));
  // O anúncio e a avaliação têm espaços próprios. Só aparecem os dados disponíveis.
  function jobOpening(j, changed) {
    const terms = $('#jobTerms'),
      link = $('#listingOpen'),
      vote = $('#ratingArea');
    const advertised = panelState.session.view === 'job';
    terms.hidden = !advertised || !j.location;
    link.hidden = !advertised;
    vote.hidden = !advertised;
    terms.innerHTML = advertised ? overviewFacts(j) : '';
    const fit = $('#headerFit');
    fit.hidden = !advertised;
    fit.innerHTML = advertised ? fitPanel(panelState.session.active) : '';
    link.innerHTML = advertised
      ? originalLink(j, j.aggregate ? 'Ver fonte secundária' : 'Abrir anúncio')
      : '';
    if (advertised) {
      const source = link.querySelector('a');
      source.dataset.tip = source.textContent;
      source.firstChild.remove();
    }
    vote.innerHTML = advertised ? ratingDisclosure(panelState.session.active) : '';
    $('#insights').hidden = !advertised;
    if (advertised) reports.show(j, changed);
  }
  function description(j) {
    const project = j.project ? '<p class="project">' + j.project + '</p>' : '';
    const work = j.tasks?.length
      ? '<section><h3>O que vais fazer</h3>' +
        project +
        '<ul class="tasks">' +
        j.tasks.map((t) => '<li>' + t + '</li>').join('') +
        '</ul></section>'
      : '';
    const skills =
      '<section class="criteriaText"><h3>' +
      (j.aggregate ? 'O que a fonte indica' : 'O que o anúncio pede') +
      '</h3>' +
      '<p><strong>' +
      (j.aggregate ? 'Perfil descrito' : 'Obrigatório') +
      '</strong> ' +
      j.requirements +
      '</p>' +
      '<p class="language"><strong>Idioma</strong> ' +
      (j.source.language ||
        'Por confirmar. O anúncio está em inglês, mas não indica o nível exigido.') +
      '</p>' +
      (j.valued ? '<p class="valued"><strong>Valorizado</strong> ' + j.valued + '</p>' : '') +
      '</section>';
    const stack = techSection(j);
    const team = j.team
      ? '<section class="context"><h3>' +
        (j.teamTitle || 'Equipa') +
        '</h3><p>' +
        j.team +
        '</p></section>'
      : '';
    const rule = j.rule
      ? '<section class="conditions"><h3>' +
        (j.ownWords ? 'Candidatura sem IA' : 'Candidatura') +
        '</h3><p>' +
        j.rule +
        '</p></section>'
      : '';
    const windowNote =
      j.international && offerFacts.get(j).mode[0] === 'Remoto'
        ? 'Confirma se podes começar entre as 06:00 e as 12:00 em Portugal continental.'
        : '';
    const notes = [j.salary, [j.hours, windowNote].filter(Boolean).join(' '), j.pending].filter(
      Boolean,
    );
    const pending = notes.length
      ? '<section class="termsNote"><h3>A confirmar</h3>' +
        notes.map((t) => '<p>' + t + '</p>').join('') +
        '</section>'
      : '';
    const left = skills + rule + (j.salary ? pending : '');
    const right = work + team + (j.salary ? '' : pending);
    $('#jobBrief').innerHTML = jobSummary(j);
    return (
      stack +
      '<div class="description"><div>' +
      left +
      '</div>' +
      (right ? '<div>' + right + '</div>' : '') +
      '</div>' +
      extraSource(j)
    );
  }
  let actionMarkup = '';
  function renderDetail(changed = false, advanceFrom = null) {
    stopJobChange();
    if (voteOptions.open) hideVoteNow(false);
    const i = panelState.session.active,
      j = jobs[i],
      s = idx(i);
    if (panelState.drafts.inspection) {
      panelState.drafts.inspection = null;
      actionMarkup = '';
    }
    const stay =
      changed &&
      panelState.session.view === 'track' &&
      panelState.drafts.eventFocus === null &&
      !!$('.progressLine');
    if (!changed) {
      if ($('#identity .environment')) $('.identity').append($('#identity .environment'));
      $('#identity').innerHTML = logo(i) + '<span>' + j.company + '</span>';
      const title = $('#detailTitle');
      title.textContent = j.title;
      if (j.source.posted) {
        const date = document.createElement('time');
        date.className = 'publishedOn';
        date.dateTime = j.source.posted;
        date.textContent = postDay.format(new Date(j.source.posted));
        date.dataset.tip = 'Data de publicação';
        date.setAttribute('aria-label', 'Publicada a ' + date.textContent);
        title.append(' ', date);
      }
    }
    const discover = panelState.session.page === 'find',
      ad = panelState.session.view === 'job';
    sheet.dataset.view = panelState.session.view;
    $('#jobBrief').hidden = !ad;
    if (!ad) $('#jobBrief').replaceChildren();
    $('.detailState').hidden = !ad;
    panelState.drafts.viewTabs.hidden = discover;
    panelState.navigation.detailTabs.update(panelState.session.view, changed);
    $('.detailState').innerHTML = discover
      ? j.verify
        ? 'A avaliar'
        : j.above
          ? 'Acima do perfil'
          : 'Por decidir'
      : status(i);

    jobOpening(j, changed);
    let html, actions;
    if (ad) {
      html = description(j);

      if (panelState.session.page === 'inbox' && !s && panelState.session.filter !== 'saved') {
        actions = browseActions(i);
      } else if (discover) {
        actions = panelState.navigation.discoveryActions(i);
      } else {
        const info = panelState.drafts.nextStep(i);
        actions =
          (panelState.drafts.isDraft(i)
            ? btn('erase', 'Apagar rascunho', 'secondary remove')
            : '') +
          btn(
            s === 0 ? 'prepare' : 'progress',
            (s === 0 ? 'Preparar candidatura' : info.action) + icon('right'),
          );
      }
    } else {
      html = panelState.drafts.tracking(i);
      actions = panelState.drafts.reviewActions(i);
    }
    if (!changed || stay) stop($('#content'));
    if (stay) panelState.drafts.refreshTracking(html);
    else $('#content').innerHTML = html;
    observeGauge();
    if (actionMarkup !== actions) {
      actionMarkup = actions;
      $('#actions').innerHTML = actions;
    }
    expandedContent();
    body.scrollTop = 0;
    layoutDetail();
    panelState.header.measureIntro();
    focusOn($('#detailTitle'));
    if (!ad) panelState.drafts.connectReview(i);
    if (
      changed &&
      panelState.session.view === 'track' &&
      advanceFrom !== null &&
      s !== advanceFrom
    ) {
      panelState.drafts.moveReading($('#liveWork'));
      panelState.drafts.advanceSteps(advanceFrom, s);
    } else if (stay) {
      panelState.drafts.moveReading($('#liveWork'));
      motion(
        $('#actions .primary'),
        [
          { opacity: 0.64, transform: 'translateY(4px)' },
          { opacity: 1, transform: 'none' },
        ],
        210,
      );
    } else if (changed) {
      const x = ad ? -9 : 9;
      motion(
        $('#content'),
        [
          { opacity: 0.44, transform: 'translateX(' + x + 'px)' },
          { opacity: 1, transform: 'none' },
        ],
        235,
      );
      motion(
        $('#actions .primary'),
        [
          { opacity: 0.55, transform: 'scale(.966)' },
          { opacity: 1, transform: 'none' },
        ],
        205,
      );
    }
  }
  // A nova ficha fica logo interativa. A animação anterior não sobrevive
  // à seleção, nem em elementos persistentes nem em elementos já removidos.
  const changingJob = new Set();
  function stopJobChange() {
    cancelDeparture();
    clearReceipt();
    for (const a of changingJob) a.cancel();
    changingJob.clear();
  }
  panelState.lifetime.listen(reduced, 'change', stopJobChange);
  function revealPart(el, frames, duration, easing, delay = 0) {
    if (!el || el.hidden || !el.getClientRects().length) return;
    const a = motion(el, frames, duration, easing, 'backwards');
    if (!a) return;
    a.effect.updateTiming({ delay });
    changingJob.add(a);
    a.onfinish = () => changingJob.delete(a);
    return a;
  }
  function reveal(selectors, ...args) {
    for (const el of sheet.querySelectorAll(selectors)) revealPart(el, ...args);
  }
  // O scroll controla translate e scale. A entrada usa transform apenas
  // na abertura da ficha e é cancelada se a seleção mudar.
  function enterIdentity() {
    if (reduced.matches) return;
    const mark = revealPart(
      $('#identity .mark'),
      [
        { transform: 'translateY(7px) scale(.81)' },
        { transform: 'translateY(-.55px) scale(1.014)', offset: 0.74 },
        { transform: 'none' },
      ],
      342,
      'cubic-bezier(.22,.68,.26,1)',
      small.matches ? 54 : 24,
    );
    const title = revealPart(
      $('#detailTitle'),
      [
        { opacity: 0.55, transform: 'translateY(10px)' },
        { opacity: 0.95, transform: 'translateY(1.8px)', offset: 0.58 },
        { opacity: 1, transform: 'none' },
      ],
      280,
      'cubic-bezier(.18,.65,.25,1)',
      small.matches ? 82 : 55,
    );

    // Uma primeira composição demorada pode consumir toda a entrada antes
    // de se ver a ficha. Limitar só o arranque a 40 ms por quadro apresentado.
    const parts = [mark, title].filter(Boolean);
    for (const a of parts) {
      a.pause();
      a.currentTime = 0;
    }
    let elapsed = 0,
      previous = document.timeline.currentTime;
    function start(now) {
      elapsed += Math.min(40, Math.max(0, now - previous));
      previous = now;
      let pending = false;
      for (const a of parts) {
        if (!changingJob.has(a)) continue;
        if (body.scrollTop > 0) {
          a.finish();
          continue;
        }
        a.currentTime = elapsed;
        if (elapsed >= 165) a.play();
        else pending = true;
      }
      if (pending) requestAnimationFrame(start);
    }
    requestAnimationFrame(start);
  }
  function replaceContent(dir) {
    if (reduced.matches) return;
    // A identidade reage logo. O resumo estabiliza à medida que a leitura
    // entra no eixo vertical. Nenhuma superfície de controlo é deslocada.
    const at = (opacity, y) => ({ opacity, transform: 'translateY(' + dir * y + 'px)' });
    reveal(
      '#detailTitle',
      [at(0.76, 6), { ...at(0.98, 1.3), offset: 0.47 }, at(1, 0)],
      178,
      'cubic-bezier(.15,.64,.27,1)',
    );
    reveal(
      '#identity',
      [
        { opacity: 0.63, filter: 'brightness(.94)' },
        { opacity: 1, filter: 'brightness(1)' },
      ],
      146,
      'ease-out',
    );
    reveal(
      '.payGroup strong',
      [at(0.74, 4), { ...at(0.99, 0.4), offset: 0.6 }, at(1, 0)],
      215,
      'cubic-bezier(.15,.66,.28,1)',
      9,
    );
    reveal(
      '.originFact,.modeGroup dd',
      [
        { opacity: 0.6, transform: 'translateX(' + dir * 4 + 'px)' },
        { opacity: 1, transform: 'none' },
      ],
      178,
      'ease-out',
      15,
    );
    reveal(
      '#content>.techSection,.phaseHead',
      [at(0.7, 3), at(1, 0)],
      172,
      'cubic-bezier(.21,.6,.34,1)',
      15,
    );
    reveal(
      '.estimateRoot,.jobFacts',
      [{ opacity: 0.69 }, { opacity: 0.95, offset: 0.55 }, { opacity: 1 }],
      160,
      'ease-in-out',
      22,
    );
    reveal(
      '#content>.description,#insights',
      [at(0.74, 7), { ...at(0.94, 2), offset: 0.48 }, at(1, 0)],
      210,
      'cubic-bezier(.16,.53,.27,1)',
      27,
    );
    reveal('#liveWork,.showEvent', [{ opacity: 0.75 }, { opacity: 1 }], 177, 'ease-out', 20);
  }
  function openDetail(i, origin, request = 'job', event = null, decision = 0) {
    if (i < 0 || !jobs[i] || (panelState.session.expanded && !onBoard())) return;
    if (
      panelState.session.active === i &&
      panelState.session.view === request &&
      panelState.drafts.eventFocus === event
    )
      return;
    panelState.drafts.commitEdit();
    hideTech(true);
    panelState.swipe.resetPhoneReading();
    const switching = panelState.session.active >= 0;
    const sourceBox = origin?.getBoundingClientRect();
    const passage =
      decision || small.matches || panelState.session.expanded
        ? null
        : leavingUnread(panelState.session.active);
    const old = panelState.session.active;
    const dir = onBoard()
      ? Math.sign(
          panelState.rail.renderedOrder.indexOf(i) - panelState.rail.renderedOrder.indexOf(old),
        ) || 1
      : i > old
        ? 1
        : -1;
    const reverting = panelState.session.closing ? visualFrame(sheet) : null;
    if (!switching) stop(sheet);
    if (panelState.session.closing && !panelState.session.expanded)
      sheet.classList.remove('expanded');
    panelState.session.closing = false;
    sheet.inert = false;
    panelState.session.savedScroll = list.scrollTop;
    panelState.session.returnFocus = origin;
    panelState.session.active = i;
    if (!records[i].read) records[i].readAt = Date.now();
    records[i].read = true;
    panelState.session.view = request;
    panelState.drafts.eventFocus = event;
    // Uma vaga aberta em «Por ler» continua no lugar até se fechar a ficha.
    renderList(false, panelState.session.filter === 'unread');
    list.scrollTop = panelState.session.savedScroll;
    finishPassage(passage);
    save();
    sheet.hidden = false;
    if (isOverlay()) {
      shade.hidden = false;
      sheet.classList.add('fromBoard');
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
    } else if (!panelState.session.expanded) releaseOverlay();
    else if (old !== i) {
      panelState.session.normalScroll = 0;
      panelState.session.previousView = request;
    }
    home.hidden = true;
    renderDetail();
    if (isOverlay()) {
      sheet.style.transformOrigin = 'center';
      motion(shade, [{ opacity: 0 }, { opacity: 1 }], 215);
      motion(
        sheet,
        [reverting || fromBox(sourceBox), { transform: 'none', opacity: 1 }],
        340,
        'cubic-bezier(.19,.85,.23,1)',
      );
    } else if (small.matches && !switching) {
      const enter = 'cubic-bezier(.26,.86,.27,1)';
      motion(
        sheet,
        [
          reverting || { transform: 'translateX(100%)', boxShadow: '-12px 0 42px #0008' },
          { transform: 'none', opacity: 1 },
        ],
        410,
        enter,
      );
      motion(
        $('#listpane'),
        [
          reverting ? visualFrame($('#listpane')) : { opacity: 1, transform: 'none' },
          { transform: 'translateX(-19%)', opacity: 0.72 },
        ],
        410,
        enter,
      );
    } else if (switching) {
      if (decision) decideMotion(decision);
      else replaceContent(dir);
    } else {
      const r = (onBoard() ? card(i) : origin).getBoundingClientRect(),
        d = sheet.getBoundingClientRect();
      sheet.style.transformOrigin =
        '0 ' + Math.max(0, Math.min(d.height, r.top + r.height * 0.5 - d.top)) + 'px';
      motion(
        sheet,
        [
          reverting || { opacity: 0.16, transform: 'translateX(-28px) scale(.917)' },
          { opacity: 1, transform: 'translateX(-1px) scale(.998)', offset: 0.79 },
          { transform: 'none' },
        ],
        410,
      );
    }
    if (!switching && panelState.session.view === 'job') enterIdentity();
    announce(jobs[i].title + ' · ' + labels[idx(i)] + '.');
  }
  function closeDetail(restore = true, decision = 0) {
    panelState.swipe.resetPhoneReading();
    stopJobChange();
    if (panelState.session.active < 0) return;
    if (voteOptions.open) hideVoteNow(false);
    panelState.drafts.commitEdit();
    panelState.drafts.eventFocus = null;
    const dismissExpanded = panelState.session.expanded && decision !== 0;
    if (dismissExpanded) {
      panelState.session.expanded = false;
      setExpandLabels(false);
      motion(shade, [{ opacity: 1 }, { opacity: 0 }], 210);
    } else if (panelState.session.expanded) expandDetail(false, false);
    if (!small.matches) panelState.session.savedScroll = list.scrollTop;
    const i = panelState.session.active;
    const passage = decision ? null : leavingUnread(i);
    const exiting = visualFrame(sheet),
      under = visualFrame($('#listpane'));
    panelState.session.active = -1;
    panelState.session.closing = true;
    home.hidden = false;
    layoutDetail();
    renderList(false);
    list.scrollTop = panelState.session.savedScroll;
    let target = panelState.session.returnFocus;
    if (restore) {
      if (!onBoard()) {
        target = stream.querySelector(
          '[data-feed="' + panelState.session.returnFocus?.dataset.feed + '"]',
        );
        if (panelState.session.page === 'tasks' && target) {
          const lane = target.closest('.workGroup').dataset.lane;
          if (lane !== panelState.navigation.workLane) panelState.navigation.selectLane(lane);
          target.scrollIntoView({ block: 'nearest' });
        }
        if (!target?.getClientRects().length)
          target =
            panelState.session.page === 'tasks'
              ? stream.querySelector('.activeLane button') || panelState.navigation.pagesButton
              : $('#' + panelState.session.page + 'Filter [aria-pressed=true]');
      }
      if (onBoard() && (!target?.getClientRects().length || target.closest('[inert]'))) {
        const order = boardOrder(),
          at = order.indexOf(i),
          remaining = visible();
        const first = remaining.find((k) => order.indexOf(k) >= at) ?? remaining.at(-1);
        target =
          first === undefined
            ? $('#empty button:not([hidden])')
            : card(first).querySelector('.pick');
      }
      if (!small.matches && target && list.contains(target)) {
        const bounds = list.getBoundingClientRect(),
          r = target.getBoundingClientRect();
        if (r.bottom < bounds.top || r.top > bounds.bottom) {
          target =
            visible()
              .map((k) => card(k).querySelector('.pick'))
              .find((el) => {
                const b = el.getBoundingClientRect();
                return b.top >= bounds.top && b.bottom <= bounds.bottom;
              }) || target;
        }
      }
      focusOn(target);
    }
    if (isOverlay()) {
      sheet.inert = true;
      const dest = target?.isConnected ? target.getBoundingClientRect() : null;
      const a =
        restore && motion(sheet, [exiting, fromBox(dest)], 225, 'cubic-bezier(.4,.04,.32,1)');
      if (restore) motion(shade, [{ opacity: 1 }, { opacity: 0 }], 225);
      finish(a, () => {
        if (panelState.session.closing) {
          releaseOverlay();
          sheet.hidden = true;
          sheet.inert = false;
          panelState.session.closing = false;
        }
      });
      return;
    }
    if (restore) finishPassage(passage);
    const phone = small.matches;
    const leave = phone ? 'cubic-bezier(.3,.02,.22,1)' : ease;
    if (phone) motion($('#listpane'), [under, { opacity: 1, transform: 'none' }], 325, leave);
    const exit = decision
      ? { transform: 'none', opacity: 0 }
      : phone
        ? { transform: 'translateX(101%)', opacity: 1 }
        : { transform: 'translateX(-14px) scale(.956)', opacity: 0 };
    const a = motion(sheet, [exiting, exit], decision ? 132 : phone ? 325 : 220, leave);
    sheet.inert = true;
    finish(a, () => {
      if (!panelState.session.closing) return;
      if (dismissExpanded) {
        sheet.classList.remove('expanded');
        releaseOverlay();
      }
      sheet.hidden = true;
      sheet.inert = false;
      panelState.session.closing = false;
    });
  }
  function go(step, prior = null) {
    if (panelState.session.active < 0) return;
    const i = panelState.session.active;
    if (step === 'pass' || step === 'shortlist') {
      advanceOffer(step === 'shortlist');
      return;
    }
    if (step === 'locate') {
      setFilter('saved');
      card(i).scrollIntoView({ block: 'nearest' });
      return;
    }
    if (step === 'resumeStage') {
      panelState.drafts.returnToCurrent();
      return;
    }
    if (panelState.drafts.inspection && !['job', 'back'].includes(step)) return;
    const advanceFrom = prior ?? (step === 'prepare' ? idx(i) : null);
    if (step === 'expand') {
      expandDetail(!panelState.session.expanded);
      return;
    }
    if (step === 'back') {
      closeDetail();
      return;
    }
    if (step === 'erase') {
      panelState.drafts.askErase(panelState.session.active, $('#actions [data-action=erase]'));
      return;
    }
    if (['keep', 'reject', 'restore', 'inboxJob'].includes(step)) {
      panelState.navigation.decide(step);
      return;
    }
    panelState.drafts.commitEdit();
    if (step === 'prepare') panelState.drafts.prepare(i);
    if (step === 'review') {
      panelState.drafts.confirmReview(i);
      return;
    }
    panelState.drafts.eventFocus = null;
    panelState.session.view = step === 'job' ? 'job' : 'track';
    save();
    renderList(false, true);
    renderDetail(true, advanceFrom);
    announce(
      panelState.drafts.nextStep(i).phase +
        '. ' +
        (panelState.session.view === 'job' ? 'Ver vaga.' : panelState.drafts.nextStep(i).next),
    );
  }

  return {
    closeDetail,
    shade,
    revealPart,
    reveal,
    openDetail,
    get actionMarkup() {
      return actionMarkup;
    },
    set actionMarkup(value) {
      actionMarkup = value;
    },
    renderDetail,
    expandDetail,
    go,
    layoutDetail,
    measureDock,
  };
}
