export function bindGestures(panelState) {
  const { small, $$, announce } = panelState.dom;
  const { stream } = panelState.session;
  let gesture;
  stream.addEventListener(
    'pointerdown',
    (e) => {
      gesture = null;
      if (
        !small.matches ||
        !['tasks', 'log'].includes(panelState.session.page) ||
        panelState.session.active >= 0 ||
        e.pointerType !== 'touch' ||
        !e.isPrimary ||
        e.clientX < 22 ||
        innerWidth - e.clientX < 22 ||
        e.target.closest('summary,[data-erase]')
      )
        return;
      gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, page: panelState.session.page };
    },
    { passive: true },
  );
  stream.addEventListener(
    'pointermove',
    (e) => {
      const g = gesture;
      if (!g || e.pointerId !== g.id || g.locked) return;
      const dx = Math.abs(e.clientX - g.x),
        dy = Math.abs(e.clientY - g.y);
      if (Math.max(dx, dy) < 12) return;
      if (dx < dy * 1.65) {
        gesture = null;
        return;
      }
      g.locked = true;
      stream.setPointerCapture(e.pointerId);
    },
    { passive: true },
  );
  stream.addEventListener('pointercancel', () => {
    gesture = null;
  });
  stream.addEventListener('pointerup', (e) => {
    const g = gesture;
    gesture = null;
    if (
      !g?.locked ||
      g.id !== e.pointerId ||
      panelState.session.page !== g.page ||
      !small.matches ||
      panelState.session.active >= 0
    )
      return;
    const dx = e.clientX - g.x;
    if (
      Math.abs(dx) < Math.max(46, stream.clientWidth * 0.14) ||
      Math.abs(dx) < 1.6 * Math.abs(e.clientY - g.y)
    )
      return;
    const options = $$(
      panelState.session.page === 'tasks' ? '#workTools button' : '#logFilter button',
    );
    const current = options.findIndex((b) => b.getAttribute('aria-pressed') === 'true');
    const dest = options[current - Math.sign(dx)];
    if (!dest) return;
    dest.click();
    announce(dest.innerText.replace(/\s+/g, ' ') + '.');
  });
}
