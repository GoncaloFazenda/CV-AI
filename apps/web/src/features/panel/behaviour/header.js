export function bindHeader(panelState) {
  const { $, icon, body, sheet, small, reduced } = panelState.dom;
  const { hideTech, showTech, scheduleDismiss } = panelState.rail;
  const { orderedTech, techRank, techEvidence, techText } = panelState.technology;
  const { layoutContext, phoneTechnologyRow, scrollContext } = panelState.swipe;
  const { jobs } = panelState.catalog;

  // Medir as duas disposições uma vez. Durante o gesto só há uma ficha e
  // os mesmos controlos, incluindo quando se inverte a direção do scroll.
  let opening = null;
  const introHero = $('#jobHero'),
    introSpace = $('#introSpace');
  // A faixa mantém as referências essenciais mesmo depois de as condições saírem.
  // Medir a largura real dos nomes das tecnologias, incluindo o indicador +N.
  const quickInfo = $('#quickInfo');
  function arrangeQuickInfo(j, usable) {
    if (panelState.rail.techAnchor?.hasAttribute('data-kept')) hideTech(true);
    const tools = orderedTech(j);
    quickInfo.innerHTML = tools.length
      ? '<div class="quickTech" role="group" aria-label="Tecnologias">' +
        tools
          .map((t) => {
            const match = techRank(t) < techEvidence.length;
            return (
              '<span' +
              (match ? ' class="familiar"' : '') +
              '>' +
              (match ? icon('check') : '') +
              techText(t) +
              '</span>'
            );
          })
          .join('') +
        '<b>+' +
        tools.length +
        '</b></div>'
      : '';
    const box = quickInfo.querySelector('.quickTech');
    if (!box) return;
    // Deixar uma só fila de referências quando a lista completa já passou.
    const room = quickInfo.clientWidth;
    const more = box.lastElementChild,
      reserved = more.offsetWidth + 7;
    const max = room < 430 ? 3 : room < 700 ? 4 : 5;
    let taken = 0,
      kept = 0;
    while (kept < tools.length && kept < max) {
      const next = taken + box.children[kept].offsetWidth + (kept ? 6 : 0);
      if (next + (kept < tools.length - 1 ? reserved : 0) > room) break;
      taken = next;
      kept++;
    }
    for (let n = kept; n < tools.length; n++) box.children[n].hidden = true;
    more.hidden = kept === tools.length;
    if (!more.hidden) {
      more.tabIndex = 0;
      more.dataset.kept = String(kept);
      more.dataset.more = String(panelState.session.active);
      more.setAttribute('role', 'note');
      more.setAttribute('aria-label', 'Outras tecnologias · ' + tools.slice(kept).join(', '));
      more.onpointerenter = (e) => {
        if (e.pointerType === 'mouse') showTech(more);
      };
      more.onpointerdown = (e) => {
        if (e.pointerType === 'mouse') e.preventDefault();
      };
      more.onpointerleave = scheduleDismiss;
      more.onfocus = () => {
        if (more.matches(':focus-visible')) showTech(more);
      };
      more.onblur = () => {
        if (panelState.rail.techAnchor === more) hideTech();
      };
    }
    more.textContent = '+' + (tools.length - kept);
    box.hidden = usable < 296 || room < reserved;
  }
  function introRect(el) {
    let x = 0,
      y = 0;
    for (let n = el; n && n !== introHero; n = n.offsetParent) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    return {
      x,
      y,
      w: el.offsetWidth,
      h: el.offsetHeight,
      font: parseFloat(getComputedStyle(el).fontSize),
    };
  }
  function resetOpening() {
    if (opening)
      for (const { el } of opening.parts) {
        el.style.translate = '';
        el.style.scale = '';
        el.style.opacity = '';
        el.style.maskImage = '';
        el.style.clipPath = '';
      }
    introHero.parentElement.classList.remove('flowing');
    quickInfo.inert = true;
    opening = null;
    introHero.classList.remove('pinned', 'tight');
    body.style.scrollPaddingTop = '';
    body.style.removeProperty('--remaining');
    sheet.style.removeProperty('--reading-start');
  }
  function measureIntro() {
    const previousY = body.scrollTop;
    resetOpening();
    layoutContext();
    if (
      panelState.session.active < 0 ||
      panelState.session.view !== 'job' ||
      sheet.hidden ||
      !body.clientWidth
    )
      return;
    phoneTechnologyRow();
    if (small.matches) {
      introSpace.style.removeProperty('--opening');
      body.style.removeProperty('--fixed-head');
      sheet.style.setProperty('--reading-start', 'var(--bar-h)');
      quickInfo.replaceChildren();
      return;
    }
    const parts = [];
    function part(sel) {
      const el = introHero.querySelector(sel);
      if (!el) return null;
      const record = { el, a: introRect(el) };
      parts.push(record);
      return record;
    }
    const company = part('#identity>span:not(.mark,.environment)'),
      mark = part('#identity .mark'),
      local = part('#identity .environment');
    const title = part('#detailTitle'),
      terms = part('#jobTerms'),
      link = part('#listingOpen');
    const meter = part('#headerFit');
    // O valor e o ícone mantêm o eixo horizontal. A barra encurta antes de subir.
    const gauge = meter.el.querySelector('.fitGauge'),
      score = meter.el.querySelector('strong');
    if (gauge && score) {
      const h = gauge.parentElement.offsetHeight;
      meter.dock = {
        inset: Math.max(0, gauge.offsetWidth - score.offsetLeft + 9),
        rise: h / 2 - gauge.offsetTop - gauge.offsetHeight / 2,
        lower: parseFloat(getComputedStyle(score.parentElement).paddingBottom) / 2,
      };
    }
    // A largura do botão também determina onde o cargo quebra. offsetWidth
    // arredonda a píxeis inteiros e, junto ao limite, fazia saltar uma linha.
    link.a.w = parseFloat(getComputedStyle(link.el).width) || link.a.w;
    const facts = part('.jobFacts');
    const groups = ['originGroup', 'modeGroup', 'payGroup']
      .map((name) => part('#jobTerms .' + name))
      .filter(Boolean);
    const localDetail = part('#jobTerms .modeGroup small');
    const full = introHero.offsetHeight,
      top = body.querySelector('.headspace').offsetHeight;
    const usable = body.clientHeight - top - $('#decisionDock').offsetHeight;
    const hidden = Math.max(0, full - usable + 38);
    introHero.classList.toggle('tight', hidden > 0);
    introHero.classList.add('compact');
    for (const item of parts) item.b = introRect(item.el);
    introHero.classList.remove('compact');
    const shift = (item, dy) => {
      if (item) item.b.y += dy;
    };
    // Manter as quebras do cargo e da localização para não saltarem de linha.
    const textFloor = (t) => t.b.y + t.a.h * Math.min(1, t.b.font / t.a.font);
    // Na versão móvel a empresa também pode conservar mais linhas do que
    // as que a medição compacta previa, mesmo depois de o ícone desaparecer.
    if (company?.b.h && textFloor(company) > company.b.y + company.b.h + 1) {
      const dy = Math.max(0, textFloor(company) + 4 - title.b.y);
      shift(title, dy);
      shift(link, dy);
    }
    arrangeQuickInfo(jobs[panelState.session.active], usable);
    const floor =
      Math.ceil(Math.max(textFloor(title), link.b.y + link.b.h, meter.b.y + meter.b.h)) + 5;
    // Os valores nunca trocam de camada. O texto preserva as quebras de
    // linha e segue o mesmo eixo que o indicador durante toda a compressão.
    const miniTags = quickInfo.querySelector('.quickTech');
    const scale = body.clientWidth < 575 ? 0.97 : 0.943;
    const hideDetail =
      !!localDetail &&
      (usable < 388 ||
        /^(?:mundial|todo o mundo|global)$/i.test(localDetail.el.textContent.trim()));
    let bottom = floor;
    let row = -1,
      y = floor;
    for (const g of [...groups].sort((a, b) => a.a.y - b.a.y)) {
      if (row >= 0 && g.a.y > row + 1) y = bottom + 5;
      row = g.a.y;
      g.endY = y;
      const h =
        hideDetail && g.el.classList.contains('modeGroup') ? localDetail.a.y - row - 3 : g.a.h;
      bottom = Math.max(bottom, y + Math.ceil(h * scale));
    }
    introHero.style.setProperty('--quick-y', bottom + 6 + 'px');
    if (miniTags && usable - bottom < 170) miniTags.hidden = true;
    const extraRow = miniTags && !miniTags.hidden ? miniTags.offsetHeight + 6 : 0;
    const originalTags = $('.techLabels');
    const revealAt = originalTags
      ? Math.min(185, Math.max(58, originalTags.offsetHeight + 41))
      : 70;
    // Manter o cargo e a empresa quando faltaria espaço para a leitura.
    // Em janelas ainda mais baixas, a própria ficha rola por baixo da barra.
    const short = usable < 295 && usable - bottom - 8 < 130;
    if (short && usable - floor < 86) {
      introHero.parentElement.classList.add('flowing');
      introSpace.style.setProperty('--opening', full + 'px');
      body.style.scrollPaddingTop = top + 5 + 'px';
      body.scrollTop = previousY;
      return;
    }
    const height = short ? floor + 5 : bottom + extraRow + 8,
      delta = Math.max(1, full - (height - extraRow));
    // A reserva extra passa gradualmente do fim para o topo. Não altera
    // a extensão do documento, a posição da lista ou o destino do gesto.
    // Numa janela baixa, reservar também espaço para o título e o primeiro
    // controlo da secção que recebeu foco, mesmo ao saltar diretamente do topo.
    const breathingRoom = Math.max(0, usable - height - 140);
    const extra =
      short || reduced.matches
        ? 0
        : Math.round(Math.min(breathingRoom, Math.max(92, delta * 0.62)));
    const distance = delta + extra;
    opening = {
      short,
      width: introHero.clientWidth,
      parts,
      company,
      mark,
      local,
      title,
      terms,
      link,
      facts,
      meter,
      groups,
      scale,
      localDetail,
      hideDetail,
      full,
      height,
      floor,
      top,
      delta,
      extra,
      distance,
      hidden,
      miniTags,
      extraRow,
      revealAt,
      last: -1,
    };
    body.style.setProperty('--fixed-head', top + height + 10 + 'px');
    body.style.scrollPaddingTop = top + height + 10 + 'px';
    introHero.style.setProperty('--link-w', link.a.w + 'px');
    introHero.style.setProperty('--link-h', link.a.h + 'px');
    introSpace.style.setProperty('--opening', full + 'px');
    body.style.setProperty('--remaining', extra + 'px');
    body.scrollTop = previousY;
    scrollIntro();
  }
  function scrollIntro() {
    if (small.matches) {
      scrollContext();
      return;
    }
    const o = opening;
    if (!o || panelState.session.active < 0 || panelState.session.view !== 'job') return;
    const y = Math.max(0, body.scrollTop),
      reducedNow = reduced.matches;
    const unit = (t) => Math.max(0, Math.min(1, t));
    const t = unit(y / o.distance);
    // No modo reduzido a altura acompanha o gesto 1:1, sem aceleração
    // nem transição. Assim um salto por teclado conserva a posição do destino.
    const p = reducedNow || o.short ? t : t + t * t * (1 - t) * 0.78;
    const after = y - o.distance - o.revealAt;
    const progress = reducedNow ? Number(after > 28) : unit(after / 64);
    const reveal = progress * progress * (3 - 2 * progress);
    if (o.last === p && reveal === o.reveal) return;
    o.last = p;
    o.reveal = reveal;
    const mix = (a, b) => a + (b - a) * p;
    const fade = (a, b) => {
      const u = unit((p - a) / (b - a));
      return u * u * (3 - 2 * u);
    };
    const px = (n) => n.toFixed(3) + 'px';
    const taken = reducedNow ? 0 : Math.max(0, Math.min(o.extra, y - o.delta * p));
    const expandRow = o.extraRow * (1 - reveal);
    const shown = mix(o.full, o.height - expandRow);
    sheet.style.setProperty('--reading-start', px(o.top + shown));
    introSpace.style.setProperty('--opening', px(o.full + taken));
    body.style.setProperty('--remaining', px(o.extra - taken));
    introHero.classList.toggle('pinned', p > 0);
    const css = (key, val) => introHero.style.setProperty('--' + key, val);
    css('shown', px(shown));
    css('veil', fade(0, 0.65));
    css('line', 1 - fade(0, 0.35));
    const move = (item, x, y, k = 1, opacity = 1) => {
      if (!item) return;
      const el = item.el;
      el.style.translate = p ? px(x) + ' ' + px(y) : '';
      el.style.scale = p && k !== 1 ? k : '';
      el.style.opacity = p && opacity !== 1 ? opacity : '';
    };
    const position = (item, opacity = 1) => {
      if (!item) return;
      const { a, b } = item;
      if (!b.h) return move(item, 0, -12 * p, 1, 1 - fade(0, 0.38));
      move(item, (b.x - a.x) * p, (b.y - a.y) * p, mix(1, Math.min(1, b.font / a.font)), opacity);
    };
    const { company, mark, local, title, terms, link, facts, meter } = o;
    position(company);
    const titleY = (title.b.y - title.a.y) * p;
    const titleScale = mix(1, Math.min(1, title.b.font / title.a.font));
    move(title, (title.b.x - title.a.x) * p, titleY, titleScale);
    if (mark)
      move(
        mark,
        0,
        (mark.b.h ? mark.b.y - mark.a.y : -12) * p,
        mix(1, mark.b.h ? mark.b.w / mark.a.w : 0.6),
        mark.b.h ? 1 : 1 - fade(0, 0.36),
      );
    if (local) move(local, 0, -10 * p, 1, 1 - fade(0, 0.32));
    position(link);
    position(meter);
    if (meter.dock) {
      const phase = (a, b) => (reducedNow ? Number(p >= 0.55) : fade(a, b));
      const label = phase(0.02, 0.46);
      css('label-alpha', 1 - label);
      css('label-shift', px(-4 * label));
      css('rail-end', px(meter.dock.inset * phase(0.05, 0.69)));
      css('rail-shift', px(meter.dock.rise * phase(0.44, 0.98)));
      css('value-shift', px(meter.dock.lower * phase(0.29, 0.92)));
    }
    const inset = Math.max(
      o.floor * p + terms.a.y * (1 - p),
      title.a.y + titleY + title.a.h * titleScale + 5,
    );
    if (o.short) {
      // Deixar as condições passar por trás da identidade como
      // parte do corpo. Não os comprimir nem os cortar antes de serem lidos.
      const distance = o.delta * t;
      for (const part of [terms, facts]) {
        if (!part) continue;
        move(part, 0, -distance, 1, 1 - fade(0.94, 1));
        const cut = inset - part.a.y + distance - 5 + 11 * t;
        part.el.style.clipPath = cut > 0 ? 'inset(' + px(cut) + ' -6px 0)' : '';
      }
      css('date-alpha', 1 - fade(0, 0.35));
      return;
    }
    for (const g of o.groups) {
      const target = inset + (g.a.y - terms.a.y) * (1 - p) + (g.endY - o.floor) * p;
      move(g, 0, target - g.a.y, mix(1, o.scale));
    }
    if (o.hideDetail) move(o.localDetail, 0, 0, 1, 1 - fade(0.1, 0.66));
    if (facts) {
      const dy = inset - terms.a.y;
      const remaining = shown - facts.a.y - dy;
      move(facts, 0, dy, 1, 1 - fade(o.hidden ? 0.56 : 0, 0.83));
      facts.el.style.maskImage = p
        ? 'linear-gradient(black ' + px(remaining - 9) + ', transparent ' + px(remaining + 1) + ')'
        : '';
    }
    quickInfo.inert = reveal < 0.25;
    css('tools-alpha', reveal);
    css('tools-entry', px(5 * (1 - reveal)));
    css('date-alpha', 1 - fade(0, 0.35));
  }
  body.addEventListener('scroll', scrollIntro, { passive: true });
  panelState.lifetime.listen(reduced, 'change', measureIntro);

  return { measureIntro, scrollIntro };
}
