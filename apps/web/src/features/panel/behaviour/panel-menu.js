import { savedKey } from '../keys';
export function bindPanelMenu(panelState) {
  const { $, focusOn, finish, readSaved } = panelState.dom;
  const { revealMenu } = panelState.overlays;
  const pagesButton = $('#pagesButton'),
    routes = $('#routes');
  function refreshCount() {
    const drafts = panelState.session?.records ?? Object.values(readSaved(savedKey));
    const n = drafts.filter((record) => record?.flow?.packet).length;
    const b = $('[data-page=tasks]');
    b.querySelector('.n').textContent = String(n);
    b.setAttribute('aria-label', 'Candidaturas · ' + n);
  }
  function closePages(restore = true) {
    if (pagesButton.getAttribute('aria-expanded') !== 'true') return;
    pagesButton.setAttribute('aria-expanded', 'false');
    if (restore) focusOn(pagesButton);
    routes.inert = true;
    const a = revealMenu(routes, false);
    finish(a, () => {
      if (routes.inert) routes.hidden = true;
    });
  }
  function showPages() {
    panelState.filters?.hideMenu(false);
    panelState.rail?.hideTech(true);
    pagesButton.setAttribute('aria-expanded', 'true');
    routes.hidden = false;
    routes.inert = false;
    revealMenu(routes, true);
    const current = routes.querySelector('[aria-checked=true]') || routes.firstElementChild;
    focusOn(current);
    current.scrollIntoView({ block: 'nearest' });
  }
  pagesButton.onclick = () =>
    pagesButton.getAttribute('aria-expanded') === 'true' ? closePages() : showPages();
  pagesButton.onkeydown = (e) => {
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      showPages();
    }
  };
  routes.onkeydown = (e) => {
    if (e.key === ' ' && e.target.matches('[data-page]')) {
      e.preventDefault();
      e.target.click();
      return;
    }
    const items = Array.from(routes.children),
      n = items.length,
      i = items.indexOf(e.target);
    const k = { ArrowDown: (i + 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (k !== undefined) {
      e.preventDefault();
      items[k].focus();
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closePages();
    }
    if (e.key === 'Tab') closePages();
  };
  routes.addEventListener('click', (event) => {
    if (event.target.closest('[data-page]') && !event.metaKey && !event.ctrlKey) closePages();
  });
  for (const type of ['pointerdown', 'focusin'])
    panelState.lifetime.listen(document, type, (e) => {
      if (!e.target.closest('.pagePicker')) closePages(false);
    });
  refreshCount();
  return { pagesButton, routes, closePages, refreshCount };
}
