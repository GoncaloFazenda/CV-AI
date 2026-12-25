import { installOptics } from '@cv-ai/ui/optics';
export function bindSegments(panelState) {
  const { reduced, motion, focusOn, $ } = panelState.dom;

  /* O mesmo seletor serve os filtros e as vistas do CV. Cada instância gere
   a sua seleção, a geometria do indicador, o arrasto e o foco. */
  const segmentMotion = { duration: 375, easing: 'cubic-bezier(.25,.68,.26,1)' };
  function segmented(group, { key, options, value, select }) {
    group.classList.add('group', 'glass');
    group.innerHTML = '<span class="lens" aria-hidden="true"></span>';
    const lens = group.firstElementChild;
    const buttons = options.map(([id, label, total]) => {
      const button = document.createElement('button');
      button.dataset[key] = id;
      button.setAttribute('aria-pressed', String(value === id));
      button.innerHTML =
        '<span>' +
        label +
        '</span>' +
        (total == null ? '' : '<span class="n">' + total + '</span>');
      button.onclick = () => select(id);
      group.append(button);
      return button;
    });
    const available = () => buttons.filter((b) => b.offsetWidth && !b.disabled);
    let drag = null,
      destination = '',
      flight = null;
    function holdLens() {
      // Conserva a última posição apresentada antes de cancelar o movimento.
      const c = getComputedStyle(lens);
      const from = { left: c.left, width: c.width, transform: c.transform, opacity: c.opacity };
      Object.assign(lens.style, from);
      if (flight) {
        flight.onfinish = null;
        flight.cancel();
        flight = null;
      }
      return from;
    }
    function positionLens(animate) {
      if (!group.offsetWidth || drag?.moved) return;
      const b = group.querySelector('[aria-pressed=true]');
      if (!b) {
        holdLens();
        lens.hidden = true;
        destination = '';
        return;
      }
      // Meça a caixa de composição, sem arredondar ao píxel nem incluir
      // a compressão de um botão premido no instante do clique.
      const options = available(),
        k = options.indexOf(b);
      const widthOf = (el) => parseFloat(getComputedStyle(el).width);
      const x = options
        .slice(0, k)
        .reduce((sum, el) => sum + widthOf(el), parseFloat(getComputedStyle(group).paddingLeft));
      const w = widthOf(b),
        target = x + ':' + w;
      if (!lens.hidden && target === destination) return;
      const initial = !destination && !lens.hidden && !lens.style.width,
        wasHidden = lens.hidden;
      lens.hidden = false;
      const moving = !!flight;
      const from = holdLens();
      const to = { left: x + 'px', width: w + 'px', transform: 'none', opacity: '1' };
      destination = target;
      if (initial || reduced.matches || (!animate && !moving) || !lens.animate) {
        Object.assign(lens.style, to);
        return;
      }
      const dx = wasHidden ? 0 : parseFloat(from.left) + parseFloat(from.width) / 2 - (x + w / 2);
      if (wasHidden) Object.assign(from, to, { transform: 'scale(.82)', opacity: '.35' });
      Object.assign(lens.style, from);
      // O destino só passa para o estilo base no fim. Mesmo um quadro pendente
      // ou uma interrupção continua a mostrar a posição corrente do indicador.
      const a = motion(
        lens,
        [
          from,
          { ...to, left: x + dx * 0.43 + 'px', transform: 'scale(1.11,.94)', offset: 0.34 },
          { ...to, left: x - dx * 0.025 + 'px', transform: 'scale(.99,1.02)', offset: 0.77 },
          to,
        ],
        segmentMotion.duration,
        segmentMotion.easing,
        'both',
      );
      flight = a;
      a.onfinish = () => {
        if (a !== flight) return;
        Object.assign(lens.style, to);
        flight = null;
        a.cancel();
      };
    }
    group.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !e.target.closest('button[aria-pressed=true]') || reduced.matches)
        return;
      drag = { id: e.pointerId, x: e.clientX, start: lens.offsetLeft, moved: false };
    });
    group.addEventListener('pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 6) return;
      if (!drag.moved) {
        group.setPointerCapture(e.pointerId);
        drag.start = parseFloat(holdLens().left);
        drag.moved = true;
        destination = '';
      }
      const x = Math.min(group.clientWidth - lens.offsetWidth - 2, Math.max(2, drag.start + dx));
      lens.style.left = x + 'px';
      lens.style.transform = 'scale(1.065,1.09)';
    });
    function dropLens(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.moved) {
        drag = null;
        const x = e.clientX;
        const b = available().find((el) => {
          const r = el.getBoundingClientRect();
          return x >= r.left && x < r.right;
        });
        if (b && e.type === 'pointerup') {
          focusOn(b);
          select(b.dataset[key]);
        } else positionLens(true);
      }
      drag = null;
    }
    group.addEventListener('pointerup', dropLens);
    group.addEventListener('pointercancel', dropLens);
    group.addEventListener('pointerleave', () => {
      if (drag && !drag.moved) drag = null;
    });
    group.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      const buttons = available(),
        n = buttons.length;
      const i = buttons.indexOf(e.target);
      if (i < 0) return;
      e.preventDefault();
      const next =
        buttons[
          { ArrowLeft: (i + n - 1) % n, ArrowRight: (i + 1) % n, Home: 0, End: n - 1 }[e.key]
        ];
      focusOn(next);
      select(next.dataset[key]);
    });
    const resize = () => positionLens(false);
    const observer = panelState.lifetime.resize(resize);
    observer.observe(group);
    resize();
    return {
      disconnect: () => observer.disconnect(),
      resize,
      update(value, animate = true) {
        for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset[key] === value));
        positionLens(animate);
      },
    };
  }
  const cvSegments = segmented($('.modes'), {
    key: 'mode',
    value: 'both',
    select: (value) => panelState.resume.displayMode(value),
    options: [
      ['old', 'Antiga'],
      ['new', 'Actualizada'],
      ['both', 'Comparar'],
    ],
  });
  panelState.lifetime.add(installOptics($('#optics'), '.glass:not(.primary),.item', true));
  return { segmented, cvSegments };
}
export function bindInboxSegments(panelState) {
  const { $ } = panelState.dom;
  const { segmented } = panelState.segments;
  const { setFilter } = panelState.rail;
  const { count } = panelState.session;
  const inboxSegments = segmented($('#filters'), {
    key: 'filter',
    value: panelState.session.filter,
    select: setFilter,
    options: [
      ['unread', 'Por ler', count('unread')],
      ['saved', 'Guardadas', count('saved')],
      ['read', 'Lidas', count('read')],
      ['all', 'Todas', count('all')],
    ],
  });
  panelState.segments.inboxSegments = inboxSegments;
}
