import { ratingLabels, ratingsKey, readRatings } from '../keys';
import rubric from '../data/rubric.json';
import { scoreOffer, weights } from '../score';

export function bindMatch(panelState) {
  const { jobs } = panelState.catalog;
  const { readSaved, icon, motion, finish, focusOn, $, stop, reduced, $$, announce, sheet } =
    panelState.dom;

  const logo = (i) =>
    '<span class="mark monogram brand-' +
    (i % 3) +
    '" aria-hidden="true">' +
    jobs[i].company
      .split(' ')
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() +
    '</span>';
  const estimate = (i) => scoreOffer(rubric[jobs[i].id]);
  const feedback = readRatings(readSaved(ratingsKey));
  // A cor acompanha a estimativa. Uma apreciação pessoal nunca altera os pontos.
  const fitTone = (n) => (n < 60 ? 'low' : n < 75 ? 'mid' : 'high');
  function fitPanel(i) {
    const est = estimate(i);
    if (!est) return '<div class="estimateRoot noEstimate">Sem estimativa</div>';
    const liquid =
      '<span class="fitGauge-currentField">' +
      '<b class="fitGauge-eddy"></b>'.repeat(3) +
      '<b class="fitGauge-bubble"></b>'.repeat(7) +
      '</span>';
    const meter =
      '<div class="fitGauge" role="meter" aria-label="Encaixe estimado" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' +
      est.score +
      '" aria-valuetext="' +
      est.score +
      '%"><i style="width:' +
      est.score +
      '%" aria-hidden="true">' +
      liquid +
      '</i></div>';
    return (
      '<div class="estimateRoot" data-tone="' +
      fitTone(est.score) +
      '"><button type="button" class="estimate" aria-haspopup="dialog" aria-expanded="false" aria-controls="scoreNotes" aria-describedby="estimateHint">' +
      '<span>Encaixe</span><strong>' +
      est.score +
      '%</strong>' +
      icon('info') +
      '</button>' +
      meter +
      '</div>'
    );
  }
  // A explicação fica na camada de diálogos. A ficha conserva o tamanho e o scroll.
  const scoreNotes = document.getElementById('scoreNotes');
  const scoreScroll = scoreNotes.querySelector('.explanation');
  scoreScroll.addEventListener('keydown', (e) => {
    if (e.key !== 'End' && e.key !== 'Home') return;
    e.preventDefault();
    scoreScroll.scrollTop = e.key === 'Home' ? 0 : scoreScroll.scrollHeight;
  });
  let scoreTrigger = null;
  function placeEstimate() {
    if (!scoreNotes.open || !scoreTrigger?.isConnected) return;
    const viewport = window.visualViewport;
    const x = viewport?.offsetLeft || 0,
      y = viewport?.offsetTop || 0;
    const vw = viewport?.width || innerWidth,
      vh = viewport?.height || innerHeight;
    const mobile = vw <= 640,
      edge = mobile ? 9 : 15;
    const button = scoreTrigger.getBoundingClientRect();
    const marker = scoreTrigger.querySelector('.icon').getBoundingClientRect();
    const cx = marker.x + marker.width / 2,
      cy = marker.y + marker.height / 2;
    const style = scoreNotes.style;
    style.maxWidth = Math.max(1, vw - 2 * edge) + 'px';
    style.maxHeight = Math.max(1, vh - 2 * edge) + 'px';
    const w = scoreNotes.offsetWidth,
      h = scoreNotes.offsetHeight;
    const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
    let left = button.right - w,
      top = button.bottom + 10;
    if (mobile) {
      left = x + (vw - w) / 2;
      top = y + vh - edge - h;
    } else if (top + h > y + vh - edge) {
      if (button.top - y >= h + edge + 10) top = button.top - h - 10;
      else {
        left = cx - w - 36;
        top = cy - h / 2;
      }
    }
    left = clamp(left, x + edge, x + vw - edge - w);
    top = clamp(top, y + edge, y + vh - edge - h);
    style.left = Math.round(left) + 'px';
    style.top = Math.round(top) + 'px';
    style.transformOrigin = mobile
      ? '50% 100%'
      : clamp(cx - left, 0, w) + 'px ' + clamp(cy - top, 0, h) + 'px';
    scoreNotes.classList.toggle('asSheet', mobile);
    scoreScroll.tabIndex = scoreScroll.scrollHeight > scoreScroll.clientHeight + 1 ? 0 : -1;
  }
  function dismissEstimate() {
    if (!scoreNotes.open || scoreNotes.hasAttribute('data-closing')) return;
    scoreNotes.setAttribute('data-closing', '');
    const current = getComputedStyle(scoreNotes);
    const a = motion(
      scoreNotes,
      [
        { opacity: current.opacity, transform: current.transform },
        {
          opacity: 0,
          transform: scoreNotes.classList.contains('asSheet') ? 'translateY(15px)' : 'scale(.97)',
        },
      ],
      135,
    );
    finish(a, () => {
      scoreNotes.close();
      restoreEstimateFocus();
    });
  }
  function restoreEstimateFocus() {
    if (scoreNotes.open) return;
    scoreNotes.removeAttribute('data-closing');
    if (scoreTrigger?.isConnected) {
      scoreTrigger.setAttribute('aria-expanded', 'false');
      focusOn(scoreTrigger);
    }
    scoreTrigger = null;
  }
  scoreNotes.addEventListener('close', restoreEstimateFocus);
  panelState.lifetime.listen(window.visualViewport, 'resize', placeEstimate);
  panelState.lifetime.listen(window.visualViewport, 'scroll', placeEstimate);
  panelState.lifetime.resize(placeEstimate).observe(scoreNotes);
  document.getElementById('headerFit').addEventListener('click', (event) => {
    const button = event.target.closest('.estimate');
    if (!button || panelState.session.active < 0 || scoreNotes.open) return;
    const est = estimate(panelState.session.active);
    if (!est) return;
    scoreTrigger = button;
    scoreNotes.removeAttribute('data-closing');
    scoreNotes.dataset.tone = fitTone(est.score);
    $('#scoreValue').textContent = est.score + '%';
    $('#scoreCriteria').innerHTML = est.parts
      .map(
        ([n, why], k) =>
          '<div><dt>' +
          weights[k][0] +
          ' <b>' +
          (n === null ? 'Sem dados' : n + '<span> / ' + weights[k][1] + '</span>') +
          '</b></dt><dd>' +
          why +
          '</dd></div>',
      )
      .join('');
    $('#scoreBasis').hidden = est.base === 100;
    $('#scoreBasis').textContent =
      est.points + ' de ' + est.base + ' pontos. Os critérios sem dados ficam fora do cálculo.';
    button.setAttribute('aria-expanded', 'true');
    scoreNotes.showModal();
    scoreScroll.scrollTop = 0;
    placeEstimate();
    const phone = scoreNotes.classList.contains('asSheet');
    motion(
      scoreNotes,
      [
        { opacity: 0.24, transform: phone ? 'translateY(26px)' : 'scale(.95)' },
        { opacity: 1, transform: 'none' },
      ],
      phone ? 255 : 195,
    );
  });
  const voteOptions = document.getElementById('voteOptions');
  function ratingDisclosure(i) {
    const n = feedback[jobs[i].id];
    return (
      '<button type="button" class="pill" id="toggleVote" aria-controls="voteOptions" aria-haspopup="dialog" aria-expanded="false"' +
      ' aria-label="' +
      (n ? n + ' de 5, ' + ratingLabels[n - 1] + '. Alterar ou retirar' : 'Avaliar esta vaga') +
      '" data-rated="' +
      !!n +
      '">' +
      icon('opinion') +
      '<span>' +
      (n ? n + ' de 5' : 'Avaliar') +
      '</span></button>'
    );
  }
  function syncVoteButton(value) {
    const b = $('#toggleVote');
    b.querySelector('span').textContent = value ? value + ' de 5' : 'Avaliar';
    b.dataset.rated = String(!!value);
    b.setAttribute(
      'aria-label',
      value
        ? value + ' de 5, ' + ratingLabels[value - 1] + '. Alterar ou retirar'
        : 'Avaliar esta vaga',
    );
  }
  function placeVote() {
    const dlg = voteOptions,
      button = $('#toggleVote');
    if (!dlg.open || !button) return;
    const vv = window.visualViewport,
      x = vv?.offsetLeft || 0,
      y = vv?.offsetTop || 0;
    const w = vv?.width || innerWidth,
      h = vv?.height || innerHeight;
    const trigger = button.getBoundingClientRect(),
      dock = $('#decisionDock').getBoundingClientRect();
    const edge = w < 660 ? 10 : 16,
      box = dlg.style,
      gap = 11;
    const width = Math.floor(Math.min(w - edge * 2, Math.max(350, Math.min(862, dock.width - 32))));
    const left = Math.round(Math.max(x + edge, Math.min(trigger.left - 7, x + w - edge - width)));
    const bottom = Math.floor(Math.min(trigger.top - gap, y + h - edge));
    box.width = width + 'px';
    box.maxHeight = Math.max(48, bottom - y - edge) + 'px';
    box.left = left + 'px';
    box.top = Math.max(y + edge, bottom - dlg.offsetHeight) + 'px';
    box.transformOrigin =
      Math.max(24, Math.min(width - 24, trigger.x + trigger.width / 2 - left)) + 'px bottom';
  }
  let voteTrigger = null,
    voteOwner = null;
  function hideVoteNow(restore = true) {
    if (!voteOptions.open) return;
    stop(voteOptions);
    voteTrigger?.setAttribute('aria-expanded', 'false');
    if (!restore) voteTrigger = null;
    voteOptions.close();
    restoreVoteFocus();
  }
  function showVote(show) {
    const d = voteOptions,
      button = $('#toggleVote');
    if (show) {
      if (!button || panelState.session.active < 0 || (d.open && !d.hasAttribute('data-closing')))
        return;
      voteTrigger = button;
      button.setAttribute('aria-expanded', 'true');
      d.removeAttribute('data-closing');
      if (!d.open) {
        $('#voteScale').innerHTML = ratingPanel(panelState.session.active);
        // A avaliação é uma superfície irmã. Não a ocultar da árvore
        // acessível quando o anúncio está ampliado. O fundo continua inerte.
        voteOwner = button.closest('[aria-modal=true]');
        voteOwner?.removeAttribute('aria-modal');
        d.show();
      }
      placeVote();
      focusOn(d.querySelector('[aria-pressed=true]') || d.querySelector('[data-rate]'));
      motion(d, [{ opacity: 0.12 }, { opacity: 1 }], 167, 'ease-out');
      if (!reduced.matches) {
        d.reveal?.cancel();
        d.reveal = d.animate(
          [
            { clipPath: 'inset(48% 58% 0 0 round 24px)' },
            { clipPath: 'inset(-28px -23px -16px -18px round 28px)', offset: 0.59 },
            { clipPath: 'inset(-8px -8px -10px -8px round 24px)', offset: 0.77 },
            { clipPath: 'inset(-64px round 24px)' },
          ],
          { duration: 322, easing: 'cubic-bezier(.16,.76,.35,1)' },
        );
      }
    } else if (d.open && !d.hasAttribute('data-closing')) {
      d.dataset.closing = '';
      voteTrigger?.setAttribute('aria-expanded', 'false');
      // O teclado regressa ao botão logo que a avaliação começa a fechar.
      if (voteTrigger?.isConnected) focusOn(voteTrigger);
      const current = {
        opacity: getComputedStyle(d).opacity,
        clipPath: getComputedStyle(d).clipPath,
      };
      d.reveal?.cancel();
      const a = motion(
        d,
        [
          {
            opacity: current.opacity,
            clipPath: current.clipPath === 'none' ? 'inset(-50px round 25px)' : current.clipPath,
          },
          { opacity: 0, clipPath: 'inset(22% 29% 0 0 round 24px)' },
        ],
        158,
        'cubic-bezier(.35,.03,.35,1)',
        'forwards',
      );
      finish(a, () => hideVoteNow());
    }
  }
  function restoreVoteFocus() {
    if (voteOptions.open) return;
    if (voteOwner?.getAttribute('role') === 'dialog' && !voteOwner.hidden)
      voteOwner.setAttribute('aria-modal', 'true');
    voteOwner = null;
    if (voteTrigger?.isConnected) {
      voteTrigger.setAttribute('aria-expanded', 'false');
      focusOn(voteTrigger);
    }
    voteTrigger = null;
    voteOptions.removeAttribute('data-closing');
  }
  voteOptions.addEventListener('close', restoreVoteFocus);
  for (const event of ['pointerdown', 'focusin'])
    panelState.lifetime.listen(
      document,
      event,
      (e) => {
        if (
          voteOptions.open &&
          !voteOptions.contains(e.target) &&
          !e.target.closest?.('#toggleVote')
        )
          hideVoteNow(false);
      },
      true,
    );
  panelState.lifetime.listen(
    document,
    'keydown',
    (e) => {
      if (!voteOptions.open || e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      e.preventDefault();
      showVote(false);
    },
    true,
  );
  voteOptions.addEventListener('keydown', (e) => {
    if (!e.target.matches('[data-rate]')) return;
    const a = Array.from(voteOptions.querySelectorAll('[data-rate]')),
      i = a.indexOf(e.target);
    const to = {
      ArrowLeft: i - 1,
      ArrowRight: i + 1,
      ArrowUp: i - 1,
      ArrowDown: i + 1,
      Home: 0,
      End: a.length - 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    focusOn(a[(to + a.length) % a.length]);
  });
  panelState.lifetime.listen(window.visualViewport, 'resize', placeVote);
  panelState.lifetime.resize(placeVote).observe(voteOptions);
  function ratingPanel(i) {
    const value = feedback[jobs[i].id];
    return (
      '<div class="feedback" role="group" aria-labelledby="fitLabel" aria-describedby="fitHint">' +
      '<div class="fitPrompt"><h3 id="fitLabel">Esta vaga encaixa contigo?</h3><span id="fitHint">Opcional</span></div>' +
      '<div class="fitOptions">' +
      ratingLabels
        .map(
          (t, k) =>
            '<button data-rate="' +
            (k + 1) +
            '" aria-pressed="' +
            (value === k + 1) +
            '"><span class="rateNumber">' +
            (k + 1) +
            icon('check') +
            '</span><span>' +
            t +
            '</span></button>',
        )
        .join('') +
      '</div></div>'
    );
  }
  voteOptions.addEventListener('click', (e) => {
    const target = e.target.closest('[data-rate]');
    if (!target || panelState.session.active < 0) return;
    const n = Number(target.dataset.rate),
      id = jobs[panelState.session.active].id;
    const value = feedback[id] === n ? null : n;
    if (value === null) delete feedback[id];
    else feedback[id] = value;
    let saved = true;
    try {
      const previous = readSaved(ratingsKey);
      panelState.storage.setItem(ratingsKey, JSON.stringify({ ...previous, [id]: value }));
    } catch {
      saved = false;
    }
    for (const el of $$('.feedback button'))
      el.setAttribute('aria-pressed', String(Number(el.dataset.rate) === value));
    // O rótulo e o fundo trocam em simultâneo. Só o número assenta suavemente.
    motion(
      target.querySelector('.rateNumber'),
      [{ scale: '.9' }, { scale: '1.045', offset: 0.64 }, { scale: '1' }],
      218,
    );
    syncVoteButton(value);
    const message =
      value === null
        ? 'Avaliação removida.'
        : 'Avaliação guardada. ' + ratingLabels[value - 1] + '.';
    announce(saved ? message : message + ' Alteração válida apenas nesta sessão.');
  });
  // A fronteira e a percentagem são fixas. Só o interior visível tem movimento.
  let gauge = null,
    inside = false,
    readingVisible = false;
  panelState.lifetime
    .intersection(
      (entries) => {
        readingVisible = entries[entries.length - 1].isIntersecting;
        lightGauge();
      },
      { root: document.getElementById('detailBody') },
    )
    .observe(document.querySelector('.advice'));
  function lightGauge() {
    document
      .querySelector('.advice')
      .classList.toggle(
        'twinkle',
        readingVisible &&
          !document.hidden &&
          !sheet.inert &&
          !sheet.hidden &&
          !$('dialog[open]') &&
          !$('.workspace').hidden &&
          !reduced.matches,
      );
    if (!gauge) return;
    gauge.classList.toggle(
      'shine',
      inside &&
        !document.hidden &&
        !reduced.matches &&
        !sheet.inert &&
        !sheet.hidden &&
        !$('dialog[open]') &&
        !$('.workspace').hidden,
    );
  }
  const gaugeObserver = panelState.lifetime.intersection(
    (events) => {
      for (const entry of events)
        if (entry.target === gauge) {
          inside = entry.isIntersecting && entry.intersectionRatio > 0.25;
          lightGauge();
        }
    },
    { threshold: [0, 0.25, 0.5, 1] },
  );
  function observeGauge() {
    gaugeObserver.disconnect();
    inside = false;
    gauge = document.querySelector('#headerFit .fitGauge');
    if (gauge) gaugeObserver.observe(gauge);
  }
  panelState.lifetime.listen(document, 'visibilitychange', lightGauge);
  panelState.lifetime.listen(reduced, 'change', lightGauge);
  const overlays = panelState.lifetime.mutation(lightGauge);
  for (const el of document.querySelectorAll('dialog,.workspace,#detail'))
    overlays.observe(el, { attributes: true, attributeFilter: ['open', 'hidden', 'inert'] });

  return {
    estimate,
    fitPanel,
    ratingDisclosure,
    voteOptions,
    hideVoteNow,
    logo,
    observeGauge,
    showVote,
    scoreNotes,
    dismissEstimate,
    placeEstimate,
    placeVote,
    feedback,
    ratingLabels,
  };
}
