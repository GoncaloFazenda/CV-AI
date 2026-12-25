import { panelStyles } from '../panel-styles';

export function bindDecisions(panelState) {
  const { sheet, reduced, list, small, $, stop, motion, btn, icon, body, finish, announce } =
    panelState.dom;
  const { jobs } = panelState.catalog;

  function releaseOverlay() {
    panelState.detail.shade.hidden = true;
    sheet.classList.remove('fromBoard');
    sheet.removeAttribute('role');
    sheet.removeAttribute('aria-modal');
  }
  function fromBox(rect) {
    const to = sheet.getBoundingClientRect();
    if (!rect?.width || !to.width) return { transform: 'scale(.96)', opacity: 0 };
    const dx = rect.left + rect.width / 2 - to.left - to.width / 2,
      dy = rect.top + rect.height / 2 - to.top - to.height / 2;
    const scale = Math.max(0.31, Math.min(0.82, rect.width / to.width));
    return {
      transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')',
      opacity: 0.08,
    };
  }
  let carry = null;
  function clearPassage() {
    if (!carry) return;
    carry.remove();
    carry = null;
  }
  function leavingUnread(i) {
    if (
      i < 0 ||
      !panelState.session.onBoard() ||
      panelState.session.filter !== 'unread' ||
      !panelState.session.records[i].read ||
      reduced.matches ||
      !panelState.session.card(i) ||
      panelState.session.card(i).hidden
    )
      return;
    const el = panelState.session.card(i),
      r = el.getBoundingClientRect(),
      box = list.getBoundingClientRect();
    if (r.bottom < box.top || r.top > box.bottom) return;
    const positions = new Map();
    for (const node of list.children)
      if (!node.hidden) {
        const y = node.getBoundingClientRect().top;
        if (y >= box.top - 2 * r.height && y <= box.bottom + 2 * r.height) positions.set(node, y);
      }
    const glyph = el.querySelector('.mark'),
      mark = glyph.getBoundingClientRect();
    return { el, r, box, mark, glyph, positions };
  }
  function finishPassage(info) {
    if (!info || !info.el.hidden || reduced.matches) return;
    clearPassage();
    const { el, r, box, mark, glyph, positions } = info;
    const mobile = small.matches,
      wait = mobile ? 165 : 0;
    const group = document.createElement('div');
    group.className = 'flight';
    group.inert = true;
    group.setAttribute('aria-hidden', 'true');
    carry = group;
    const ghost = el.cloneNode(true),
      badge = glyph.cloneNode(true);
    ghost.hidden = false;
    ghost.style.cssText = '';
    for (const node of ghost.querySelectorAll('[id]')) node.removeAttribute('id');
    for (const node of [ghost, ...ghost.querySelectorAll('*')]) {
      for (const key of Object.keys(node.dataset)) delete node.dataset[key];
    }
    const x = mobile ? parseFloat(getComputedStyle(list).paddingLeft) : r.left;
    const width = mobile ? list.clientWidth - 2 * x : r.width;
    const left = mobile ? $('#app').getBoundingClientRect().left + x : x;
    const dest = $(
        el.querySelector('.star').getAttribute('aria-pressed') === 'true'
          ? '[data-filter=saved]'
          : '[data-filter=read]',
      ),
      end = dest.getBoundingClientRect();
    const ax = left + mark.left - r.left,
      ay = mark.top,
      dx = end.left + end.width / 2 - ax - mark.width / 2,
      dy = end.top + end.height / 2 - ay - mark.height / 2;
    Object.assign(ghost.style, {
      position: 'absolute',
      top: r.top + 'px',
      left: left + 'px',
      width: width + 'px',
      height: r.height + 'px',
      transformOrigin: '12% 18%',
      overflow: 'hidden',
    });
    Object.assign(badge.style, {
      position: 'absolute',
      top: ay + 'px',
      left: ax + 'px',
      width: mark.width + 'px',
      height: mark.height + 'px',
      zIndex: 3,
    });
    ghost.querySelector('.mark').style.visibility = 'hidden';
    group.append(ghost, badge);
    if (mobile) group.style.zIndex = 5;
    const cut = Math.max(0, $('.filters').getBoundingClientRect().bottom + 6 - r.top);
    ghost.style.clipPath = 'inset(' + cut + 'px 0 0 round 12px)';
    document.body.append(group);
    const timing = { delay: wait, fill: 'both', easing: 'cubic-bezier(.27,.75,.19,1)' };
    ghost.animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'translateY(-14px) scale(.8)' },
      ],
      { ...timing, duration: 230 },
    );
    const endFlight = badge.animate(
      [
        { transform: 'none', opacity: 1 },
        {
          transform: 'translate(' + dx * 0.65 + 'px,' + dy * 0.43 + 'px) scale(.8)',
          opacity: 1,
          offset: 0.46,
        },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.18)', opacity: 0 },
      ],
      { ...timing, duration: 430, easing: 'cubic-bezier(.3,.06,.24,1)' },
    );
    endFlight.onfinish = () => {
      group.remove();
      if (carry === group) carry = null;
    };
    dest.animate(
      [
        { backgroundColor: 'transparent' },
        { backgroundColor: '#ffffff2b', offset: 0.3 },
        { backgroundColor: 'transparent' },
      ],
      { duration: 380, delay: wait + 290 },
    );
    for (const node of list.children) {
      if (node.hidden || !positions.has(node)) continue;
      stop(node);
      const y = node.getBoundingClientRect().top,
        delta = positions.get(node) - y;
      if (Math.abs(delta) < 1 || y > box.bottom) continue;
      const a = motion(
        node,
        [{ transform: 'translateY(' + delta + 'px)' }, { transform: 'none' }],
        340,
        'cubic-bezier(.24,.74,.19,1)',
        'backwards',
      );
      a?.effect.updateTiming({ delay: wait + 40 });
    }
  }
  function browseActions(i) {
    return (
      btn('pass', icon('pass') + 'Passar', 'secondary') +
      '<span class="decisionDivider" aria-hidden="true"></span>' +
      (panelState.session.isSaved(panelState.session.records[i])
        ? btn('locate', 'Ver em Guardadas' + icon('bookmark'))
        : btn('shortlist', 'Guardar' + icon('bookmark')))
    );
  }
  // Os controlos e a moldura ficam no lugar. A confirmação leva o nome
  // da vaga acabada de tratar, mesmo que a seguinte já esteja em leitura.
  const receipt = document.getElementById('decisionReceipt');
  let receiptTimer;
  function clearReceipt() {
    clearTimeout(receiptTimer);
    stop(receipt);
    receipt.hidden = true;
  }
  // A ficha que sai vive fora da área com overflow. O conteúdo é inerte
  // e a seleção seguinte fica disponível enquanto se completa o percurso.
  let leavingSheet, decisionStyles;
  function prepareDecisionStyles() {
    if (decisionStyles || reduced.matches || !('adoptedStyleSheets' in document)) return;
    const rules = new CSSStyleSheet();
    rules.replaceSync(
      panelStyles() +
        '\n*,*::before,*::after{backdrop-filter:none!important;animation:none!important;transition:none!important}',
    );
    decisionStyles = rules;
  }
  window.requestIdleCallback?.(prepareDecisionStyles);
  function cancelDeparture() {
    leavingSheet?.remove();
    leavingSheet = null;
  }
  // O separador continua assinalado mesmo que se feche a ficha ou se
  // saia do modo ampliado. A seleção do filtro não muda com esta indicação.
  let destinationTimer, lastDestination;
  function clearDestination() {
    clearTimeout(destinationTimer);
    if (lastDestination) {
      stop(lastDestination.querySelector('.n'));
      lastDestination.removeAttribute('data-arrival');
    }
    lastDestination = null;
  }
  function showDestination(keep) {
    clearDestination();
    const target = $(keep ? '#filters [data-filter=saved]' : '#filters [data-filter=read]');
    lastDestination = target;
    target.dataset.arrival = '';
    destinationTimer = setTimeout(clearDestination, 4080);
    return target.querySelector('.n');
  }
  function resetDecisionFeedback() {
    clearDestination();
    clearReceipt();
    cancelDeparture();
  }
  function snapshotOffer(keep) {
    if (reduced.matches || panelState.session.view !== 'job' || !('adoptedStyleSheets' in document))
      return;
    const box = sheet.getBoundingClientRect();
    const top = Math.max(
      $('#detailBar').getBoundingClientRect().bottom,
      panelState.drafts.viewTabs.getBoundingClientRect().bottom + 6,
    );
    const height = $('#decisionDock').getBoundingClientRect().top - top;
    if (height < 64 || box.width < 80) return;
    // Só o papel entre as duas barras muda. Manter a altura e o scroll
    // originais evita reposicionar o texto ao capturar uma ficha já lida.
    const snapshot = document.createElement('div');
    snapshot.className = 'departing';
    snapshot.inert = true;
    snapshot.setAttribute('aria-hidden', 'true');
    Object.assign(snapshot.style, {
      left: box.left + 'px',
      top: top + 'px',
      width: box.width + 'px',
      height: height + 'px',
    });
    const shadow = snapshot.attachShadow({ mode: 'closed' });
    prepareDecisionStyles();
    shadow.adoptedStyleSheets = [decisionStyles];
    const frame = sheet.cloneNode(false),
      paper = body.cloneNode(true);
    frame.append(paper);
    Object.assign(frame.style, {
      position: 'absolute',
      inset: 'auto',
      left: '0',
      top: box.top - top + 'px',
      width: '100%',
      height: box.height + 'px',
      margin: '0',
      borderRadius: '0',
      boxShadow: 'none',
      background: 'none',
      borderColor: 'transparent',
      backdropFilter: 'none',
      transformOrigin: '50% ' + (top - box.top + height / 2) + 'px',
      transform: 'none',
    });
    const badge = document.createElement('div');
    badge.innerHTML = icon(keep ? 'bookmark' : 'pass');
    const mono = document.body.classList.contains('monoUI');
    const ink = mono ? '#fff' : keep ? '#ffde94' : '#c3e1ff';
    const base = mono ? '#303035' : keep ? '#483618' : '#233950';
    Object.assign(badge.style, {
      position: 'absolute',
      left: '50%',
      top: '50%',
      width: '46px',
      height: '46px',
      margin: '-23px',
      borderRadius: '50%',
      display: 'grid',
      placeItems: 'center',
      color: ink,
      background: 'linear-gradient(145deg,#ffffff22,transparent 58%),' + base,
      boxShadow: 'inset 0 0 0 1px #ffffff38,inset 0 2px 3px #ffffff23',
    });
    Object.assign(badge.firstElementChild.style, {
      width: '22px',
      height: '22px',
      fill: keep ? 'currentColor' : 'none',
    });
    const sprites = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sprites.setAttribute('width', '0');
    sprites.setAttribute('height', '0');
    const references = [...frame.querySelectorAll('use[href^="#"]'), badge.querySelector('use')];
    for (const id of new Set(references.map((u) => u.getAttribute('href').slice(1)))) {
      const symbol = document.getElementById(id);
      if (symbol?.localName === 'symbol') sprites.append(symbol.cloneNode(true));
    }
    shadow.append(sprites, frame, badge);
    return {
      snapshot,
      paper,
      frame,
      badge,
      y: body.scrollTop,
      cx: box.left + box.width / 2,
      cy: top + height / 2,
      w: box.width,
      h: height,
    };
  }
  function flyDecision(keep, prior, counter) {
    if (!prior || reduced.matches) return;
    const { snapshot, paper, frame, badge, y, cx, cy, w, h } = prior;
    // Com a lista visível, a ficha converge no contador. Em ecrã inteiro
    // o mesmo gesto termina no símbolo da confirmação, junto ao botão.
    const toTab =
      !panelState.session.expanded && !small.matches && counter.getClientRects().length > 0;
    const dest = toTab ? counter : receipt.querySelector('.icon');
    const end = dest.getBoundingClientRect();
    const dx = end.left + end.width / 2 - cx,
      dy = end.top + end.height / 2 - cy;
    const smooth = (t) => t * t * (3 - 2 * t);
    const ramp = (t, a, b) => smooth(Math.min(1, Math.max(0, (t - a) / (b - a))));
    const duration = toTab ? Math.min(765, 566 + Math.hypot(dx, dy) * 0.16) : 585;
    const fold = 275 / duration;
    const steps = 48,
      paperFrames = [];
    const path = Array.from({ length: steps + 1 }, (_, n) => {
      const t = n / steps,
        u = smooth(t),
        bow = Math.sin(Math.PI * u);
      // Guardar descreve o arco superior. Passar segue primeiro à esquerda.
      const x = toTab
        ? keep
          ? dx * u * u + Math.min(w * 0.28, 220) * bow * (1 - u)
          : dx * u * (2 - u)
        : dx * u * u + 2 * u * (1 - u) * (keep ? 1 : -1) * (w / 2 - 28);
      const y = toTab
        ? keep
          ? dy * (1 - Math.pow(1 - u, 2.7))
          : dy * u * u
        : keep
          ? dy * u * u - h * 0.12 * bow
          : dy * u;
      const foldIn = ramp(t, 0, fold),
        land = ramp(t, 0.82, 1);
      const insetY = (h / 2 - 23) * foldIn,
        insetX = (w / 2 - 23) * foldIn;
      // A impressão acompanha a superfície, sem cortar as palavras nas margens.
      const zoom = 1 - foldIn * (1 - 46 / Math.max(w, h));
      paperFrames.push({
        transform: 'scale(' + zoom + ')',
        opacity: 1 - ramp(t, fold * 0.26, fold * 0.78),
      });
      return {
        clipPath: 'inset(' + insetY + 'px ' + insetX + 'px round ' + (12 + 28 * foldIn) + 'px)',
        transform:
          'translate3d(' +
          x +
          'px,' +
          y +
          'px,0) scale(' +
          (1 - land * (1 - end.height / 46)) +
          ')',
        opacity: 1 - ramp(t, 0.88, 1),
      };
    });
    leavingSheet = snapshot;
    document.body.append(snapshot);
    paper.scrollTop = y;
    const timing = { duration, fill: 'both' };
    const exit = snapshot.animate(path, timing);
    frame.animate(paperFrames, timing);
    badge.animate(
      [
        { transform: 'scale(.64)', opacity: 0 },
        { transform: 'scale(.64)', opacity: 0, offset: fold * 0.53 },
        { transform: 'scale(1.07)', opacity: 1, offset: fold * 0.89 },
        { transform: 'scale(1)', opacity: 1, offset: fold },
        { transform: 'scale(1)', opacity: 1 },
      ],
      timing,
    );
    exit.onfinish = () => {
      snapshot.remove();
      if (leavingSheet === snapshot) leavingSheet = null;
    };
    if (toTab) {
      const landing = motion(
        dest,
        [
          { transform: 'none' },
          { transform: 'scale(1.17)', offset: 0.33 },
          { transform: 'scale(.98)', offset: 0.76 },
          { transform: 'none' },
        ],
        305,
        'ease-out',
      );
      landing?.effect.updateTiming({ delay: duration - 66 });
    } else {
      motion(
        dest,
        [{ opacity: 0.12 }, { opacity: 0.12, offset: 0.85 }, { opacity: 1 }],
        duration,
        'linear',
      );
    }
  }
  function decideMotion(dir) {
    if (reduced.matches) return;
    // A ficha nova assenta no plano de leitura sem mexer nos controlos.
    const x = -dir * Math.min(22, body.clientWidth * 0.04);
    panelState.detail.revealPart(
      body,
      [
        {
          transform: 'translate3d(' + x + 'px,9px,0) scale(.981)',
          opacity: 0.12,
          easing: 'cubic-bezier(.16,.65,.27,1)',
        },
        {
          transform: 'translate3d(0,-.7px,0) scale(1.001)',
          opacity: 1,
          offset: 0.77,
          easing: 'ease-out',
        },
        { transform: 'none', opacity: 1 },
      ],
      365,
      'linear',
      56,
    );
    if (!small.matches)
      panelState.detail.reveal(
        '#identity',
        [
          { opacity: 0.15, transform: 'translateY(4px)' },
          { opacity: 1, transform: 'none' },
        ],
        212,
        'cubic-bezier(.19,.62,.27,1)',
        30,
      );
  }
  function acknowledgeDecision(i, keep, anchor, prior) {
    clearReceipt();
    const d = keep ? 1 : -1;
    receipt.dataset.saved = String(keep);
    receipt.innerHTML = icon(keep ? 'bookmark' : 'pass') + '<div><b></b><span></span></div>';
    receipt.querySelector('b').textContent = keep ? 'Em Guardadas' : 'Em Lidas';
    receipt.querySelector('span').textContent = jobs[i].company;
    receipt.hidden = false;
    // Medidas do controlo antes de trocar a vaga, inclusive no último item.
    const gap = 12,
      mid = anchor.left + anchor.width / 2,
      width = receipt.offsetWidth;
    const left = Math.round(Math.max(gap, Math.min(innerWidth - width - gap, mid - width / 2)));
    receipt.style.left = left + 'px';
    receipt.style.bottom = Math.round(innerHeight - anchor.top + 24) + 'px';
    receipt.style.transformOrigin = mid - left + 'px bottom';
    flyDecision(keep, prior, showDestination(keep));
    motion(
      receipt,
      [
        {
          opacity: 0.48,
          transform: 'translateY(9px) scale(.91)',
          easing: 'cubic-bezier(.15,.64,.31,1)',
        },
        { opacity: 1, transform: 'translateY(-2px) scale(1.015)', offset: 0.65 },
        { opacity: 1, transform: 'none' },
      ],
      276,
      'ease-out',
    );
    receiptTimer = setTimeout(() => {
      const a = motion(
        receipt,
        [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'translate(' + 8 * d + 'px,3px) scale(.97)' },
        ],
        180,
        'ease-in',
      );
      finish(a, () => {
        receipt.hidden = true;
      });
    }, 3080);
  }
  function advanceOffer(keep) {
    if (panelState.session.page !== 'inbox' || panelState.session.active < 0) return;
    const source = $(keep ? '#actions [data-action=shortlist]' : '#actions [data-action=pass]');
    if (!source || source.disabled) return;
    const anchor = source.getBoundingClientRect();
    const i = panelState.session.active,
      order = panelState.rail.renderedOrder;
    if (keep && !panelState.session.isSaved(panelState.session.records[i]))
      panelState.rail.toggleFavorite(i, null);
    const next = order
      .slice(order.indexOf(i) + 1)
      .find((n) =>
        panelState.session.matches(panelState.session.records[n], panelState.session.filter, n),
      );
    const direction = keep ? 1 : -1;
    const prior = snapshotOffer(keep);
    if (next === undefined) {
      panelState.detail.closeDetail(true, direction);
    } else {
      panelState.detail.openDetail(
        next,
        panelState.session.card(next).querySelector('.pick'),
        'job',
        null,
        direction,
      );
      const rect = panelState.session.card(next).getBoundingClientRect(),
        box = list.getBoundingClientRect();
      if (rect.top < box.top || rect.bottom > box.bottom)
        list.scrollTop = Math.max(
          0,
          panelState.session.card(next).offsetTop - (small.matches ? 82 : 12),
        );
      panelState.session.savedScroll = list.scrollTop;
    }
    acknowledgeDecision(i, keep, anchor, prior);
    announce(
      (keep ? 'Guardaste a vaga de ' : 'Passaste a vaga de ') +
        jobs[i].company +
        (keep ? '. Disponível em Guardadas.' : '. Disponível em Lidas.') +
        (next === undefined
          ? ' Fim da lista.'
          : ' ' + jobs[next].title + ' · ' + jobs[next].company),
    );
  }

  return {
    browseActions,
    resetDecisionFeedback,
    showDestination,
    clearPassage,
    cancelDeparture,
    clearReceipt,
    leavingUnread,
    finishPassage,
    releaseOverlay,
    fromBox,
    decideMotion,
    advanceOffer,
  };
}
