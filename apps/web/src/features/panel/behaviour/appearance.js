export function bindAppearance(panelState) {
  const { readSaved, $, announce, stop, motion, finish } = panelState.dom;
  const edgeVeil = $('#edgeVeil');

  // Preferências locais e independentes das vagas, do perfil e dos rascunhos.
  (() => {
    const key = 'cv-ai-appearance-v1',
      saved = readSaved(key);
    const sceneNames = { carbon: 'Grafite', tide: 'Maré', iris: 'Íris', dusk: 'Poente' };
    let scene = Object.hasOwn(sceneNames, saved.scene) ? saved.scene : 'carbon';
    let mono = saved.mono === true,
      grey = saved.grey !== false;
    const pop = $('#appearance'),
      trigger = $('#appearanceButton'),
      field = $('#wallField');
    const choice = $('#sceneChoice'),
      options = $('#sceneOptions'),
      ui = $('#monoUI'),
      wall = $('#monoScene');
    const buttons = Object.entries(sceneNames).map(([v, name]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.scene = v;
      b.setAttribute('role', 'option');
      b.tabIndex = -1;
      b.innerHTML = '<span class="swatch" aria-hidden="true" data-art="' + v + '"></span>' + name;
      options.append(b);
      return b;
    });
    // Réplica sem IDs. O SVG partilha as definições do original.
    const echo = field.cloneNode(true);
    echo.removeAttribute('id');
    echo.classList.add('edgeWall');
    echo.querySelector('defs')?.remove();
    echo.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    edgeVeil.append(echo);
    const selected = () => buttons.find((b) => b.dataset.scene === scene);
    function paint(commit = true) {
      echo.dataset.art = field.dataset.art = scene;
      echo.classList.toggle('monochrome', grey);
      field.classList.toggle('monochrome', grey);
      pop.classList.toggle('monochrome', grey);
      for (const layer of [field, echo].flatMap((surface) => [
        ...surface.querySelectorAll('.wallLayer'),
      ]))
        layer.style.opacity = layer.dataset.art === scene ? '1' : '0';
      document.body.classList.toggle('monoUI', mono);
      document.body.classList.toggle('wallLight', !grey || scene !== 'carbon');
      document.body.style.setProperty(
        '--wash',
        grey
          ? '#222'
          : { carbon: '#182033', tide: '#12303b', iris: '#2b2041', dusk: '#3c2330' }[scene],
      );
      ui.setAttribute('aria-checked', String(mono));
      wall.setAttribute('aria-checked', String(grey));
      $('#sceneName').textContent = sceneNames[scene];
      choice.firstElementChild.dataset.art = scene;
      for (const b of buttons) b.setAttribute('aria-selected', String(b === selected()));
      if (commit)
        try {
          panelState.storage.setItem(key, JSON.stringify({ mono, grey, scene }));
        } catch {
          announce('A aparência só foi alterada nesta sessão.');
        }
    }
    paint(false);
    function place() {
      const r = trigger.getBoundingClientRect(),
        top = Math.max(9, Math.round(r.bottom) + 9);
      pop.style.setProperty('--look-y', top + 'px');
      pop.style.top = top + 'px';
      pop.style.right =
        Math.max(
          12,
          Math.min(
            innerWidth - Math.min(338, innerWidth - 24) - 12,
            innerWidth - r.right - (r.top > 50 ? 0 : 48),
          ),
        ) + 'px';
    }
    function showList(open, restore = false, animate = true) {
      const from = options.offsetHeight;
      stop(options);
      if (!open && restore) choice.focus({ preventScroll: true });
      choice.setAttribute('aria-expanded', String(open));
      options.inert = !open;
      options.hidden = false;
      const target = open ? options.scrollHeight : 0;
      const a =
        animate && from !== target
          ? motion(
              options,
              [
                { height: from + 'px', opacity: from ? 1 : 0, marginTop: from ? '8px' : '0px' },
                { height: target + 'px', opacity: open ? 1 : 0, marginTop: open ? '8px' : '0px' },
              ],
              open ? 310 : 238,
              open ? 'cubic-bezier(.2,.82,.22,1.065)' : 'cubic-bezier(.43,.025,.27,1)',
            )
          : null;
      const reveal = () => {
        if (open) options.scrollIntoView({ block: 'nearest' });
        else options.hidden = true;
      };
      if (open) selected().focus({ preventScroll: true });
      finish(a, reveal);
    }
    pop.addEventListener('beforetoggle', (e) => {
      const open = e.newState === 'open';
      trigger.setAttribute('aria-expanded', String(open));
      if (open) {
        panelState.filters?.hideMenu(false);
        options.hidden = true;
        place();
      } else {
        stop(options);
        choice.setAttribute('aria-expanded', 'false');
        options.inert = true;
      }
    });
    pop.addEventListener('toggle', (e) => {
      if (e.newState === 'open') {
        pop.scrollTop = 0;
        ui.focus({ preventScroll: true });
      }
    });
    panelState.lifetime.listen(window, 'resize', () => {
      if (pop.matches(':popover-open')) place();
    });
    ui.onclick = () => {
      mono = !mono;
      paint();
    };
    wall.onclick = () => {
      grey = !grey;
      paint();
    };
    choice.onclick = () => showList(choice.getAttribute('aria-expanded') !== 'true', true);
    options.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      scene = b.dataset.scene;
      paint();
      showList(false, true);
      announce('Fundo ' + sceneNames[scene] + (grey ? ', monocromático.' : ', a cores.'));
    };
    pop.addEventListener('keydown', (e) => {
      const k = e.key;
      if (k === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (!options.inert && !options.hidden) showList(false, true);
        else {
          pop.hidePopover();
          trigger.focus({ preventScroll: true });
        }
        return;
      }
      if (e.target === choice && ['ArrowDown', 'ArrowUp'].includes(k)) {
        e.preventDefault();
        showList(true);
        return;
      }
      const n = buttons.indexOf(e.target);
      if (n === -1) return;
      const dest = {
        Home: 0,
        End: buttons.length - 1,
        ArrowRight: n + 1,
        ArrowLeft: n - 1,
        ArrowUp: n - 2,
        ArrowDown: n + 2,
      }[k];
      if (dest != null) {
        e.preventDefault();
        buttons[(dest + buttons.length) % buttons.length].focus();
      } else if (k === 'Tab') showList(false, true);
    });
    pop.addEventListener('focusout', (e) => {
      if (
        e.relatedTarget &&
        e.relatedTarget !== trigger &&
        !pop.contains(e.relatedTarget) &&
        pop.matches(':popover-open')
      )
        pop.hidePopover();
    });
  })();
}
