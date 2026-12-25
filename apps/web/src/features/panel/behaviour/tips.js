export function bindTips(panelState) {
  const { stop, reduced, finish, motion } = panelState.dom;
  const queryEase = 'cubic-bezier(.2,.78,.2,1)';

  // Legendas fora do fluxo dos botões. A abertura nunca altera a caixa clicável.
  (() => {
    const tip = document.createElement('div');
    tip.id = 'controlTip';
    tip.setAttribute('aria-hidden', 'true');
    const native = typeof tip.showPopover === 'function';
    if (native) tip.setAttribute('popover', 'manual');
    else tip.hidden = true;
    document.body.append(tip);
    let owner = null,
      pending,
      order = 0;
    function dismiss(immediate = false) {
      clearTimeout(pending);
      owner = null;
      const seq = ++order;
      if (native ? !tip.matches(':popover-open') : tip.hidden) return;
      const close = () => {
        if (order !== seq) return;
        stop(tip);
        if (native) tip.hidePopover();
        else tip.hidden = true;
      };
      if (immediate || reduced.matches) close();
      else
        finish(
          motion(
            tip,
            [{ opacity: getComputedStyle(tip).opacity }, { opacity: 0 }],
            104,
            'ease-out',
            'forwards',
          ),
          close,
        );
    }
    function display(el) {
      if (
        owner !== el ||
        !el.isConnected ||
        !el.getClientRects().length ||
        el.closest('[inert]') ||
        el.matches('[aria-expanded=true]')
      )
        return;
      if (!el.matches(':hover,:focus-visible')) return;
      const label = el.dataset.tip;
      if (!label) return;
      const shortcut = label.match(/ \((Esc|\/)\)$/);
      tip.textContent = shortcut ? label.slice(0, -shortcut[0].length) : label;
      if (shortcut) {
        const k = document.createElement('kbd');
        k.textContent = shortcut[1];
        tip.append(k);
      }
      if (native) tip.showPopover();
      else tip.hidden = false;
      const r = el.getBoundingClientRect(),
        width = tip.offsetWidth,
        height = tip.offsetHeight;
      const x = Math.max(9, Math.min(innerWidth - width - 9, r.left + (r.width - width) / 2));
      const below = r.top < height + 20 || !!el.closest('#detailBar,header,.filters,.viewerTop');
      const y = below && r.bottom + height + 17 < innerHeight ? r.bottom + 8 : r.top - height - 8;
      tip.style.left = Math.round(x) + 'px';
      tip.style.top = Math.round(Math.max(8, y)) + 'px';
      motion(
        tip,
        [
          { opacity: 0, transform: 'translateY(' + (below ? -3 : 3) + 'px)' },
          { opacity: 1, transform: 'none' },
        ],
        168,
        queryEase,
      );
    }
    function queue(el, delay) {
      if (!el || el === owner) return;
      dismiss(true);
      owner = el;
      pending = setTimeout(() => display(el), delay);
    }
    panelState.lifetime.listen(document, 'pointerover', (e) => {
      if (e.pointerType === 'mouse') queue(e.target.closest('[data-tip]'), 390);
    });
    panelState.lifetime.listen(document, 'pointerout', (e) => {
      if (owner && owner.contains(e.target) && !owner.contains(e.relatedTarget)) dismiss();
    });
    panelState.lifetime.listen(document, 'focusin', (e) => {
      if (e.target.matches(':focus-visible') && !e.target.hasAttribute('autofocus'))
        queue(e.target.closest('[data-tip]'), 410);
    });
    panelState.lifetime.listen(document, 'focusout', (e) => {
      if (owner?.contains(e.target)) dismiss();
    });
    for (const name of ['scroll', 'pointerdown', 'keydown', 'wheel'])
      panelState.lifetime.listen(
        document,
        name,
        () => {
          if (owner) dismiss(true);
        },
        { capture: true, passive: true },
      );
    for (const name of ['blur', 'resize'])
      panelState.lifetime.listen(window, name, () => dismiss(true));
  })();
}
