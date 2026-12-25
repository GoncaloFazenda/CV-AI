import { revealGlassMenu } from '@cv-ai/ui/menu-motion';
export function bindOverlays(panelState) {
  const { $$, motion, finish } = panelState.dom;
  // Se a moldura se expandir dentro do scroller cria scroll temporário.
  const menuSkins = new WeakMap();
  function menuSkin(menu) {
    let glass = menuSkins.get(menu);
    if (!glass) {
      glass = document.createElement('span');
      glass.className = 'menuGlass';
      glass.setAttribute('aria-hidden', 'true');
      menu.after(glass);
      menuSkins.set(menu, glass);
      const align = () => {
        if (menu.hidden || !menu.offsetParent) return;
        const frame = menu.getBoundingClientRect(),
          parent = menu.offsetParent,
          r = parent.getBoundingClientRect();
        const anchor = menu.previousElementSibling.getBoundingClientRect();
        Object.assign(glass.style, {
          width: frame.width + 'px',
          height: frame.height + 'px',
          left: frame.left - r.left - parent.clientLeft + parent.scrollLeft + 'px',
          top: frame.top - r.top - parent.clientTop + parent.scrollTop + 'px',
        });
        glass.style.setProperty(
          '--hinge',
          Math.max(24, Math.min(frame.width - 24, anchor.left + anchor.width / 2 - frame.left)) +
            'px',
        );
      };
      panelState.lifetime.resize(align).observe(menu);
      panelState.lifetime.listen(window, 'resize', align);
      glass.place = align;
    }
    glass.place();
    return glass;
  }
  function revealMenu(menu, opening) {
    return revealGlassMenu(menu, menuSkin(menu), opening, panelState.dom);
  }
  function modalIn(dialog) {
    dialog.showModal();
    motion(
      dialog,
      [
        { opacity: 0.2, transform: 'scale(.925) translateY(15px)' },
        { opacity: 1, transform: 'scale(1.005)', offset: 0.74 },
        { transform: 'none' },
      ],
      340,
    );
  }
  function modalOut(dialog) {
    if (dialog === panelState.resume.viewer && panelState.resume.cvOpening) {
      dialog.close();
      return;
    }
    if (dialog === panelState.match?.scoreNotes) return panelState.match.dismissEstimate();
    if (dialog === panelState.match?.voteOptions) return panelState.match.showVote(false);
    const a = motion(
      dialog,
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'scale(.958) translateY(6px)' },
      ],
      155,
    );
    finish(a, () => dialog.close());
  }
  for (const dlg of $$('dialog')) {
    dlg.querySelector('[data-cancel]').onclick = () => modalOut(dlg);
    dlg.addEventListener('cancel', (e) => {
      e.preventDefault();
      modalOut(dlg);
    });
    dlg.addEventListener('click', (e) => {
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        modalOut(dlg);
    });
  }
  return { modalIn, modalOut, revealMenu };
}
