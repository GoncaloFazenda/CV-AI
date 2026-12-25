export function bindResume(panelState) {
  const { $, icon, small, motion, focusOn } = panelState.dom;
  const { cvSegments } = panelState.segments;
  const { modalOut } = panelState.overlays;

  /* O CV só é solicitado após o clique em «Mostrar CV». Sem leitura dos
   bytes pelo painel, dados persistentes, servidores ou serviços externos. */
  const viewer = $('#viewer'),
    viewerInner = $('#viewerInner'),
    full = $('#full');
  const versions = ['old', 'new'];
  const localURLs = { old: null, new: null };
  let mode = 'both',
    nativeFull = false;
  function displayPDF(v) {
    const box = $('[data-version="' + v + '"] .paper');
    box.replaceChildren();
    const url = localURLs[v];
    function placeholder(text) {
      box.innerHTML = '<p>' + icon('cv') + text + '</p>';
      // Um leitor externo é sempre uma ação manual e apenas para ficheiros locais.
      if (!url) return;
      const link = document.createElement('a');
      link.className = 'cvLocalLink';
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute(
        'aria-label',
        'Abrir o PDF da versão ' + (v === 'old' ? 'antiga' : 'atualizada') + ' no dispositivo',
      );
      link.innerHTML = 'Abrir PDF' + icon('external');
      box.firstElementChild.append(link);
    }
    if (!url) {
      placeholder(
        v === 'old' ? 'Escolhe um PDF deste dispositivo.' : 'Ainda não há uma versão actualizada',
      );
      return;
    }
    if (navigator.pdfViewerEnabled === false) {
      placeholder('Este navegador não tem um leitor de PDF integrado.');
      return;
    }
    const frame = document.createElement('iframe');
    frame.title = v === 'old' ? 'CV · Versão antiga' : 'CV · Versão actualizada';
    frame.referrerPolicy = 'no-referrer';
    frame.addEventListener('error', () => {
      if (frame.isConnected) placeholder('Não foi possível abrir o PDF. Usa «Escolher PDF».');
    });
    frame.src = url + '#view=FitH&toolbar=0&navpanes=0';
    box.append(frame);
  }
  function displayMode(value, animate = true) {
    const previous = mode;
    mode = value;
    viewer.dataset.mode = mode;
    cvSegments.update(mode, animate);
    if (!animate || previous === mode) return;
    if (small.matches) {
      const shift =
        mode === 'both' || previous === 'both'
          ? 'translateY(5px)'
          : 'translateX(' + (mode === 'new' ? 10 : -10) + 'px)';
      motion(
        $('.viewports'),
        [
          { opacity: 0.7, transform: shift },
          { opacity: 1, transform: 'none' },
        ],
        210,
        'cubic-bezier(.15,.73,.27,1)',
      );
    } else
      motion(
        $('.viewports'),
        [
          { opacity: 0.64, transform: 'scale(.985)' },
          { opacity: 1, transform: 'none' },
        ],
        245,
      );
  }
  for (const v of versions) {
    const input = $('#file-' + v);
    const choose = $('[data-pick="' + v + '"]');
    const privacy = document.createElement('span');
    privacy.className = 'cvLocal';
    privacy.innerHTML = icon('shield') + 'Só neste dispositivo';
    choose.before(privacy);
    choose.setAttribute(
      'aria-label',
      'Escolher PDF para a versão ' + (v === 'old' ? 'antiga' : 'actualizada'),
    );
    choose.onclick = () => input.click();
    input.onchange = () => {
      const file = input.files[0];
      if (!file || !viewer.open) return;
      if (file.type !== 'application/pdf' && !(file.type === '' && /\.pdf$/i.test(file.name))) {
        $('#cvLive').textContent = 'Escolhe um ficheiro PDF.';
        input.value = '';
        return;
      }
      const previous = localURLs[v];
      localURLs[v] = URL.createObjectURL(file);
      displayPDF(v);
      if (previous) URL.revokeObjectURL(previous);
      input.value = '';
      $('#cvLive').textContent =
        'PDF escolhido para a versão ' + (v === 'old' ? 'antiga.' : 'actualizada.');
    };
  }
  panelState.lifetime.listen(small, 'change', () => {
    if (!viewer.open) return;
    cvSegments.resize();
  });
  function setFull(active) {
    viewer.classList.toggle('expanded', active);
    const label = active ? 'Sair do ecrã inteiro' : 'Ecrã inteiro';
    full.innerHTML = icon(active ? 'small' : 'full') + '<span>' + label + '</span>';
    full.setAttribute('aria-pressed', String(active));
    full.setAttribute('aria-label', label);
    full.dataset.tip = label;
  }
  full.onclick = async () => {
    if (viewer.classList.contains('expanded')) {
      nativeFull = false;
      setFull(false);
      if (document.fullscreenElement === viewerInner)
        await document.exitFullscreen().catch(() => {});
    } else {
      setFull(true);
      try {
        if (viewerInner.requestFullscreen) {
          await viewerInner.requestFullscreen();
          nativeFull = document.fullscreenElement === viewerInner;
        }
      } catch {
        /* A folha já ocupa todo o espaço disponível no navegador. */
      }
    }
  };
  panelState.lifetime.listen(document, 'fullscreenchange', () => {
    if (document.fullscreenElement === viewerInner) setFull(true);
    else if (viewer.open && nativeFull) {
      nativeFull = false;
      modalOut(viewer);
    }
  });
  // O load de um PDF confirma a navegação do iframe, mas a primeira página
  // ainda é desenhada pelo leitor do navegador. Deixar o leitor compor a imagem
  // no tamanho final antes da entrada. O navegador não expõe o primeiro paint.
  let cvOpening = null;
  function cancelCvOpening() {
    if (!cvOpening) return;
    clearTimeout(cvOpening.limit);
    cancelAnimationFrame(cvOpening.paint);
    cvOpening = null;
    viewer.removeAttribute('aria-busy');
    viewerInner.inert = false;
    $('#cvLive').textContent = '';
  }
  function revealCv(ticket) {
    if (!viewer.open || cvOpening !== ticket) return;
    cancelCvOpening();
    focusOn($('#cvClose'));
    motion(
      viewer,
      [
        { opacity: 0, transform: 'translateY(7px) scale(.983)' },
        { opacity: 1, transform: 'none' },
      ],
      205,
      'cubic-bezier(.15,.82,.22,1)',
    );
  }
  $('#showCv').onclick = () => {
    if (viewer.open) return;
    setFull(false);
    displayMode(small.matches ? 'old' : 'both', false);
    const ticket = {};
    cvOpening = ticket;
    viewer.setAttribute('aria-busy', 'true');
    viewerInner.inert = true;
    viewer.showModal();
    cvSegments.resize();
    versions.forEach(displayPDF);
    const frame = $('[data-version="old"] .paper iframe');
    if (!frame) {
      revealCv(ticket);
      return;
    }
    $('#cvLive').textContent = 'A abrir o currículo…';
    // Saída limitada, inclusive quando o leitor não emite load ou há erro.
    ticket.limit = setTimeout(() => revealCv(ticket), 680);
    frame.addEventListener('error', () => revealCv(ticket), { once: true });
    frame.addEventListener(
      'load',
      () => {
        if (cvOpening !== ticket) return;
        const loaded = performance.now();
        let frames = 0;
        function settled(now) {
          if (cvOpening !== ticket) return;
          if (++frames >= 8 && now - loaded >= 210) revealCv(ticket);
          else ticket.paint = requestAnimationFrame(settled);
        }
        ticket.paint = requestAnimationFrame(settled);
      },
      { once: true },
    );
  };
  viewer.onclose = async () => {
    cancelCvOpening();
    nativeFull = false;
    const leftFull =
      document.fullscreenElement === viewerInner ? document.exitFullscreen().catch(() => {}) : null;
    setFull(false);
    for (const v of versions) {
      $('[data-version="' + v + '"] .paper').replaceChildren();
      if (localURLs[v]) URL.revokeObjectURL(localURLs[v]);
      localURLs[v] = null;
      $('#file-' + v).value = '';
    }
    $('#cvLive').textContent = '';
    if (leftFull) await leftFull;
    if (!viewer.open) focusOn($('#showCv'));
    requestAnimationFrame(() => {
      if (!viewer.open && document.activeElement === document.body) focusOn($('#showCv'));
    });
  };

  return {
    viewer,
    get cvOpening() {
      return cvOpening;
    },
    set cvOpening(value) {
      cvOpening = value;
    },
    displayMode,
  };
}
