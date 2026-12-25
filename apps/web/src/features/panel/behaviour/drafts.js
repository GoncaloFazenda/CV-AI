export function bindDrafts(panelState) {
  const { records, states, idx, inInbox, save, status, stream } = panelState.session;
  const { jobs } = panelState.catalog;
  const { packetFor, packetValid, hasLocalForm, activeFields, fieldProblem } = panelState.forms;
  const { safe, $, reduced, ease, animations, body, sheet, btn, focusOn, announce, motion, icon } =
    panelState.dom;
  const { originalLink, originalLinkTo } = panelState.facts;
  const { measureDock, go, closeDetail } = panelState.detail;
  const { changeLabel, renderList } = panelState.rail;
  const { modalIn, modalOut } = panelState.filters;

  /* A revisão apenas regista o que foi consultado neste dispositivo.
   Não há envio, confirmação de receção ou leitura de documentos. */
  const when = new Intl.DateTimeFormat('pt-PT', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  const isDraft = (i) => !!records[i].flow.packet;
  const eventNames = {
    prepare: 'Preparação iniciada',
    edit: 'Alterações guardadas',
    invalidate: 'Aprovação anulada',
    approve: 'Versão aprovada localmente',
    review: 'Revisão local concluída',
    erase: 'Rascunho apagado',
  };
  function logEvent(i, kind) {
    const f = records[i].flow;
    // O histórico conserva a versão sem duplicar os dados de contacto.
    f.events.push({ kind, at: Date.now(), packet: { v: f.packet.v, local: true } });
  }
  function changePhase(i, k) {
    records[i].state = states[k];
  }
  function prepare(i) {
    if (jobs[i].verify || idx(i) !== 0 || !inInbox(records[i])) return;
    const f = records[i].flow,
      j = jobs[i];
    f.packet = packetFor(j, ++f.seq);
    f.approved = null;
    changePhase(i, 1);
    logEvent(i, 'prepare');
  }
  function approveVersion(i) {
    const f = records[i].flow;
    if (
      idx(i) !== 1 ||
      !packetValid(jobs[i], f.packet) ||
      !Object.values(f.packet.values).some((t) => t.trim())
    )
      return false;
    f.approved = structuredClone(f.packet);
    changePhase(i, 2);
    logEvent(i, 'approve');
    return true;
  }
  function nextStep(i) {
    const phase = states[idx(i)],
      j = jobs[i];
    switch (idx(i)) {
      case 0:
        return { phase, next: j.next, action: 'Quero candidatar-me' };
      case 1:
        return hasLocalForm(j)
          ? {
              phase,
              next: 'O rascunho fica neste navegador. Revê os dados antes de aprovar.',
              action: 'Rever e editar rascunho',
            }
          : {
              phase,
              next:
                j.source.channel === 'Email'
                  ? 'Confirma o prazo e o destinatário no anúncio.'
                  : 'Confirma os campos diretamente no anúncio.',
              action: 'Retomar preparação',
            };
      case 2:
        return {
          phase: 'Aprovada · não enviada',
          next: 'Versão aprovada. Falta concluir a candidatura no portal.',
          action: 'Ver versão aprovada',
        };
    }
  }
  function eventMeta(e) {
    return 'Versão ' + e.packet.v + ' · Registo local';
  }
  function copyText(p, i = panelState.session.active) {
    if (p.checks) {
      const checks = p.checks
        .filter((c) => c.checked)
        .map((c) => safe(c.text))
        .join(' · ');
      return (
        '<p>' +
        (checks || 'Preparação anterior') +
        '</p>' +
        (p.text ? '<p class="preserve">' + safe(p.text) + '</p>' : '')
      );
    }
    const j = jobs[i],
      f = records[i].flow;
    const packet = p.values ? p : p.local && f.packet?.v === p.v ? f.packet : null;
    if (!packet)
      return (
        '<p>' + (p.local ? 'Versão anterior à preparação atual.' : 'Rascunho apagado.') + '</p>'
      );
    if (!hasLocalForm(j)) return '<p>Os campos são preenchidos no portal da vaga.</p>';
    const items = activeFields(j).filter((field) => packet.values[field.id]?.trim());
    return items.length
      ? '<dl class="versionCopy">' +
          items
            .map(
              ({ id, label }) =>
                '<div><dt>' +
                safe(label) +
                '</dt><dd class="preserve">' +
                safe(packet.values[id]) +
                '</dd></div>',
            )
            .join('') +
          '</dl>'
      : '<p>Ainda não há dados para aprovar. Volta à preparação para os preencher.</p>';
  }
  function timeline(i, single = false) {
    const events = records[i].flow.events;
    if (!events.length) return '';
    return (
      '<section class="timeline">' +
      (single ? '<h3>Histórico local</h3>' : '') +
      events
        .map((e, n) => {
          if (single && eventFocus !== n) return '';
          return (
            '<details data-event="' +
            n +
            '"' +
            (eventFocus === n ? ' open' : '') +
            '><summary><span>' +
            safe(eventNames[e.kind]) +
            '</span><time datetime="' +
            new Date(e.at).toISOString() +
            '">' +
            when.format(e.at) +
            '</time><small>' +
            safe(eventMeta(e)) +
            '</small></summary><div class="eventText">' +
            copyText(e.packet, i) +
            '</div></details>'
          );
        })
        .reverse()
        .join('') +
      '</section>'
    );
  }
  /* A revisão é de uma cópia local. Nunca equivale a uma candidatura. */
  let editing = null,
    eventFocus = null;
  const viewTabs = $('#views'),
    eraseBox = $('#erase');
  const stepAt = (s) => s;
  const doneCount = (s) => (s === 2 ? 3 : s);
  function eventForStep(i, k) {
    const events = records[i].flow.events;
    if (k >= doneCount(idx(i))) return null;
    if (k === 0) return events.findLast((e) => e.kind === 'prepare');
    if (k === 1) return events.findLast((e) => e.kind === 'edit' || e.kind === 'prepare');
    if (k === 2) return events.findLast((e) => e.kind === 'approve');
  }
  function progressSteps(i) {
    const s = idx(i),
      names = hasLocalForm(jobs[i])
        ? ['Decidir', 'Preparar', 'Aprovar']
        : ['Decidir', jobs[i].source.channel === 'Email' ? 'Por email' : 'No portal'];
    return (
      '<ol class="steps" aria-label="Preparação local">' +
      names
        .map((name, k) => {
          const done = k < doneCount(s),
            current = !done && k === stepAt(s);
          const desc = done ? 'Concluído' : current ? 'Passo atual' : 'Pendente';
          const mark = done
            ? '<svg class="icon tickPath" viewBox="0 0 24 24"><path d="m4 12.2 5.4 5.6L20 6.4" pathLength="1"/></svg><i class="pulse"></i>'
            : current
              ? ''
              : k + 1;
          const event = eventForStep(i, k);
          const link = event ? 'button' : 'span';
          const action = event
            ? ' type="button" data-consult="' +
              k +
              '" data-tip="Consultar · ' +
              eventNames[event.kind] +
              '" aria-label="Consultar · ' +
              name +
              '" aria-pressed="false"'
            : '';
          return (
            '<li class="' +
            (done ? 'complete' : current ? 'here' : '') +
            '"' +
            (current ? ' aria-current="step"' : '') +
            '>' +
            '<' +
            link +
            ' class="stepLink"' +
            action +
            '><span class="node" aria-hidden="true">' +
            mark +
            (current || (k === 2 && s === 2)
              ? '<span class="stepCursor">' + (current ? k + 1 : '') + '</span>'
              : '') +
            '</span>' +
            '<span>' +
            name +
            '</span><span class="sr"> · ' +
            desc +
            '</span></' +
            link +
            '></li>'
          );
        })
        .join('') +
      '</ol>'
    );
  }
  // Só há movimento ao avançar nesta ficha, nunca ao restaurar o estado guardado.
  function advanceSteps(from, to) {
    if (reduced.matches || from === to || !$('.steps') || !Element.prototype.animate) return;
    const nodes = Array.from($('.steps').querySelectorAll('.node'));
    const start = stepAt(from),
      end = Math.min(stepAt(to), 3);
    const pause = readback.open ? 105 : 0;
    const play = (el, keyframes, duration, delay = 0, easing = ease) => {
      if (!el) return;
      const a = el.animate(keyframes, {
        duration,
        delay: pause + delay,
        easing,
        fill: 'backwards',
      });
      animations.set(el, a);
    };
    if (start < end) {
      const runner = nodes[end].querySelector('.stepCursor');
      const dx = nodes[start].closest('li').offsetLeft - nodes[end].closest('li').offsetLeft;
      const travel = [
        { transform: 'translateX(' + dx + 'px)', opacity: 1, color: 'transparent' },
        { transform: 'translateX(0px)', opacity: 1, color: '#131313', offset: to === 2 ? 0.91 : 1 },
      ];
      if (to === 2) travel.push({ opacity: 0, transform: 'scale(.84)' });
      play(runner, travel, to === 2 ? 405 : 325, 0, 'cubic-bezier(.27,.75,.22,1)');
    }
    for (let k = doneCount(from); k < doneCount(to); k++) {
      const node = nodes[k],
        delay = 48 + (k - doneCount(from)) * 188;
      play(
        node.querySelector('.tickPath path'),
        [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
        248,
        delay,
        'cubic-bezier(.38,.02,.28,1)',
      );
      play(
        node.querySelector('.pulse'),
        [
          { transform: 'scale(.91)', opacity: 0 },
          { opacity: 0.66, offset: 0.21 },
          { transform: 'scale(1.59)', opacity: 0 },
        ],
        440,
        delay,
        'cubic-bezier(.16,.68,.32,1)',
      );
    }
    play(
      $('.phaseHead'),
      [
        { opacity: 0.44, transform: 'translateY(3px)' },
        { opacity: 1, transform: 'none' },
      ],
      205,
    );
    play(
      $('#actions .primary'),
      [
        { opacity: 0.52, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'none' },
      ],
      222,
    );
  }
  const flexibleText = CSS.supports('field-sizing', 'content');
  function fitText(el) {
    if (flexibleText || !el || !el.offsetWidth) return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 2 + 'px';
  }
  function sizeEditors() {
    if (!flexibleText) body.querySelectorAll('textarea').forEach(fitText);
  }
  if (!flexibleText) panelState.lifetime.resize(sizeEditors).observe(body);

  function reservedFields(j) {
    const personal = j.fields.filter((f) => f.atPortal);
    if (!personal.length) return '';
    const required = personal.every((f) => f.required === true);
    return (
      '<section class="reserved"><h3>A completar no portal' +
      (required ? ' · Obrigatório' : '') +
      '</h3>' +
      (personal.length === 1
        ? '<p>' + safe(personal[0].label) + '.</p>'
        : '<ul>' +
          personal
            .map(
              (f) =>
                '<li>' +
                safe(f.label) +
                (!required && f.required ? ' <span>· Obrigatório</span>' : '') +
                '</li>',
            )
            .join('') +
          '</ul>') +
      (j.ownWords
        ? '<p>As perguntas de autoidentificação são voluntárias. Responde diretamente no portal.</p>'
        : '') +
      '</section>'
    );
  }
  function inputMarkup(field, p) {
    const { id, label, type, required } = field,
      value = p.values[id] || '';
    const empty = required === true && !value.trim();
    const attrs =
      ' id="entry-' +
      id +
      '" data-entry-field="' +
      id +
      '" aria-describedby="hint-' +
      id +
      '" autocomplete="off" autocapitalize="off"' +
      (required === true ? ' required' : '');
    const control =
      type === 'textarea'
        ? '<textarea' + attrs + ' rows="3">' + safe(value) + '</textarea>'
        : '<input type="' + type + '"' + attrs + ' value="' + safe(value) + '">';
    return (
      '<div class="entry' +
      (type === 'textarea' || id === 'availability' ? ' wide' : '') +
      '">' +
      '<div class="entryLabel"><label for="entry-' +
      id +
      '">' +
      safe(label) +
      '</label><span id="hint-' +
      id +
      '" class="fieldHint">' +
      (empty ? 'Em falta' : '') +
      '</span></div>' +
      control +
      '</div>'
    );
  }
  function panelFields(i, p) {
    const j = jobs[i],
      fields = activeFields(j);
    if (!fields.length) return '<p class="manualReason">' + safe(j.source.form[1]) + '</p>';
    const unconfirmed = fields.some((f) => f.required === null)
      ? '<p class="unspecified">O anúncio não identifica todos os campos obrigatórios. Confirma-os no formulário.</p>'
      : '';
    return (
      '<div class="fillOffer" id="fillOffer" hidden><button class="glass pill" id="fillProfile" aria-describedby="fillNames">Preencher campos vazios</button><span id="fillNames"></span></div>' +
      unconfirmed +
      '<div class="fieldGrid">' +
      fields.map((f) => inputMarkup(f, p)).join('') +
      '</div>' +
      reservedFields(j)
    );
  }
  function tracking(i) {
    const r = records[i],
      f = r.flow,
      p = f.packet,
      info = nextStep(i),
      j = jobs[i];
    if (eventFocus !== null)
      return '<div class="trackGrid showEvent">' + timeline(i, true) + '</div>';
    const notes =
      '<aside class="notes"><label for="note">Notas internas</label><small>Ficam só neste navegador.</small>' +
      '<textarea id="note" rows="1" autocomplete="off" placeholder="Adicionar nota…" maxlength="1600">' +
      safe(r.note) +
      '</textarea></aside>';
    const history = f.events.length
      ? '<section id="panel-history" aria-labelledby="historyTitle"><h3 id="historyTitle" tabindex="-1">Histórico local</h3>' +
        timeline(i) +
        '</section>'
      : '';
    const prompt =
      idx(i) === 2 ? 'Editar os dados exige nova aprovação. O envio é manual.' : info.next;
    const source =
      p && !hasLocalForm(j)
        ? ''
        : '<div class="sourceRow">' + originalLink(j, 'Abrir anúncio') + '</div>';
    return (
      '<div class="tracking"><div class="progressLine"><div class="phaseHead"><h3 id="phase">' +
      info.phase +
      '</h3><p id="next">' +
      prompt +
      '</p></div>' +
      progressSteps(i) +
      '</div><div class="trackGrid" id="liveWork">' +
      source +
      (j.rule && (j.ownWords || !p) ? '<p class="rule">' + j.rule + '</p>' : '') +
      (p
        ? '<section id="packetFields" aria-label="Preparação">' + panelFields(i, p) + '</section>'
        : '') +
      (p && j.source.alternative ? '<p class="unspecified">' + j.source.alternative + '</p>' : '') +
      notes +
      history +
      '</div><section class="trackGrid" id="consultation" aria-label="Consulta de fase" hidden></section></div>'
    );
  }
  let inspection = null;
  function consultStep(k) {
    const ev = eventForStep(panelState.session.active, k);
    if (!ev || panelState.session.view !== 'track' || eventFocus !== null) return;
    if (inspection?.k === k) {
      returnToCurrent();
      return;
    }
    const link = $('[data-consult="' + k + '"]'),
      area = $('#consultation'),
      p = ev.packet;
    if (!inspection)
      inspection = {
        buttons: Array.from($('#actions').children),
        y: body.scrollTop,
        next: $('#next').textContent,
      };
    inspection.k = k;
    $('#next').textContent = 'Apenas para leitura.';
    $('#phase').textContent = 'Fase atual · ' + nextStep(panelState.session.active).phase;
    for (const b of sheet.querySelectorAll('[data-consult]'))
      b.setAttribute('aria-pressed', String(b === link));
    $('#liveWork').hidden = true;
    area.hidden = false;
    area.innerHTML =
      '<header class="consultHead"><h3 tabindex="-1">A consultar · ' +
      eventNames[ev.kind] +
      '</h3><time datetime="' +
      new Date(ev.at).toISOString() +
      '">' +
      when.format(ev.at) +
      ' · Versão ' +
      p.v +
      '</time></header>' +
      copyText(p);
    $('#actions').innerHTML = btn('resumeStage', 'Voltar à fase atual');
    measureDock();
    body.scrollTop = 0;
    focusOn(link);
    moveReading(area, 1);
    announce(
      'A consultar ' +
        eventNames[ev.kind] +
        '. Fase atual. ' +
        nextStep(panelState.session.active).phase +
        '.',
    );
  }
  function returnToCurrent() {
    if (!inspection) return;
    const { buttons, y, k, next } = inspection;
    inspection = null;
    $('#phase').textContent = nextStep(panelState.session.active).phase;
    $('#next').textContent = next;
    const link = $('[data-consult="' + k + '"]');
    link?.setAttribute('aria-pressed', 'false');
    $('#consultation').hidden = true;
    $('#consultation').replaceChildren();
    $('#liveWork').hidden = false;
    $('#actions').replaceChildren(...buttons);
    measureDock();
    body.scrollTop = y;
    sizeEditors();
    focusOn(link);
    moveReading($('#liveWork'), -1);
    announce(
      'Fase atual. ' + nextStep(panelState.session.active).phase + '. ' + $('#next').textContent,
    );
  }
  function moveReading(el, dir = 1) {
    const a = motion(
      el,
      [
        { opacity: 0.52, transform: 'translateY(' + dir * 8 + 'px)' },
        { opacity: 1, transform: 'none' },
      ],
      242,
      'cubic-bezier(.22,.74,.24,1)',
    );
    if (a && readback.open) a.effect.updateTiming({ delay: 105, fill: 'backwards' });
  }
  function refreshTracking(html) {
    const before = $('.progressLine');
    const template = document.createElement('template');
    template.innerHTML = html;
    const after = template.content.querySelector('.progressLine');
    if (!before || !after) {
      $('#content').replaceChildren(template.content);
      return;
    }
    before
      .querySelector('.phaseHead')
      .replaceChildren(...Array.from(after.querySelector('.phaseHead').children));
    const steps = before.querySelector('.steps');
    steps.replaceChildren(...Array.from(after.querySelector('.steps').children));
    $('#liveWork').replaceWith(template.content.querySelector('#liveWork'));
  }
  $('#content').addEventListener('click', (e) => {
    const link = e.target.closest('button[data-consult]');
    if (link) consultStep(+link.dataset.consult);
  });
  function reviewActions(i) {
    if (eventFocus !== null) return btn('progress', 'Ver estado atual');
    const s = idx(i);
    if (!s) return btn('prepare', 'Quero candidatar-me');
    const j = jobs[i],
      manual = !hasLocalForm(j);
    const main =
      manual || s === 2
        ? originalLinkTo(
            j,
            manual ? j.source.url : j.fields[0].source,
            manual ? 'Abrir anúncio' : 'Abrir formulário',
            'glass pill primary externalAction',
          )
        : btn('review', 'Continuar' + icon('right'));
    return btn('erase', 'Apagar rascunho', 'secondary remove') + main;
  }
  function indicate(el, field, validate = false) {
    const missing = field.required === true && !el.value.trim();
    const problem = validate ? fieldProblem(field, el.value) : missing ? 'Em falta' : '';
    $('#hint-' + field.id).textContent = problem;
    if (validate && problem) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
    return problem;
  }
  function stageEdit(el) {
    const i = panelState.session.active,
      f = records[i].flow;
    if (!isDraft(i) || panelState.session.view !== 'track' || eventFocus !== null || inspection)
      return;
    const field = activeFields(jobs[i]).find((k) => k.id === el.dataset.entryField);
    if (!field) return;
    indicate(el, field);
    if (f.packet.values[field.id] === el.value) return;
    const invalid = !!f.approved;
    if (invalid) {
      f.approved = null;
      logEvent(i, 'invalidate');
      changePhase(i, 1);
      changeLabel($('#phase'), nextStep(i).phase, -1);
      changeLabel($('#next'), 'Alteraste os dados. Revê a nova versão antes de a aprovar.', -1);
      $('.steps').outerHTML = progressSteps(i);
      panelState.detail.actionMarkup = reviewActions(i);
      $('#actions').innerHTML = panelState.detail.actionMarkup;
      motion(
        $('#actions .primary'),
        [
          { opacity: 0.64, transform: 'scale(.976)' },
          { opacity: 1, transform: 'none' },
        ],
        210,
      );
      announce($('#next').textContent);
    }
    const first = !editing;
    if (first) {
      f.packet.v = ++f.seq;
      editing = { i };
      logEvent(i, 'edit');
    }
    f.packet.values[field.id] = el.value;
    save();
    if (first) {
      $('.detailState').innerHTML = status(i);
      renderList(false, true);
      if ($('#panel-history .timeline')) $('#panel-history .timeline').outerHTML = timeline(i);
    }
  }
  function connectReview() {
    sizeEditors();
    panelState.profile.refreshOffer();
    if (eventFocus !== null)
      focusOn(sheet.querySelector('details[data-event="' + eventFocus + '"] summary'));
  }
  const readback = $('#readback');
  let reviewing = null;
  function confirmReview(i) {
    const j = jobs[i];
    if (idx(i) !== 1 || readback.open || !hasLocalForm(j)) return;
    let first = null;
    for (const field of activeFields(j)) {
      const el = $('#entry-' + field.id);
      // Inclui alterações feitas pelo preenchimento nativo do navegador.
      if (records[i].flow.packet.values[field.id] !== el.value) stageEdit(el);
      if (indicate(el, field, true) && !first) first = el;
    }
    if (first) {
      first.scrollIntoView({ block: 'center' });
      focusOn(first);
      announce('Verifica o campo ' + first.labels[0].textContent + '.');
      return;
    }
    commitEdit();
    const p = structuredClone(records[i].flow.packet);
    if (!packetValid(j, p)) return;
    reviewing = { i, packet: p };
    $('#approvedCopy').innerHTML =
      '<p class="to">' +
      safe(j.company) +
      ' · ' +
      safe(j.title) +
      '</p>' +
      '<p class="versionMark">Versão ' +
      p.v +
      ' · ' +
      safe(new URL(p.source).hostname) +
      '</p>' +
      (j.ownWords ? '<p class="rule">' + j.rule + '</p>' : '') +
      copyText(p, i) +
      reservedFields(j) +
      '<p class="hint">A aprovação aplica-se apenas aos dados desta versão e fica neste navegador. O CV não é anexado.</p>';
    $('#acceptPackage').disabled = !Object.values(p.values).some((t) => t.trim());
    modalIn(readback);
    $('#approvedCopy').scrollTop = 0;
    focusOn($('#approvedCopy'));
  }
  $('#returnEditor').onclick = () => {
    readback.dataset.edit = 'yes';
    modalOut(readback);
  };
  $('#acceptPackage').onclick = () => {
    const current = reviewing;
    if (
      !current ||
      current.i !== panelState.session.active ||
      idx(panelState.session.active) !== 1 ||
      editing
    )
      return;
    if (
      JSON.stringify(records[panelState.session.active].flow.packet) !==
      JSON.stringify(current.packet)
    ) {
      modalOut(readback);
      announce('Os dados mudaram. Revê a candidatura de novo.');
      return;
    }
    if (!approveVersion(panelState.session.active)) return;
    reviewing = null;
    save();
    modalOut(readback);
    go('progress', 1);
  };
  readback.onclose = () => {
    if (readback.dataset.edit === 'yes') {
      delete readback.dataset.edit;
      const point = $('#packetFields [data-entry-field]');
      focusOn(point);
      point?.scrollIntoView({ block: 'center' });
    } else focusOn(reviewing ? $('#actions [data-action="review"]') : $('#detailTitle'));
    reviewing = null;
    $('#approvedCopy').replaceChildren();
  };
  $('#content').addEventListener('input', (e) => {
    if (panelState.session.active < 0 || panelState.session.view !== 'track') return;
    if (e.target.matches('textarea')) fitText(e.target);
    if (e.target.id === 'note') {
      records[panelState.session.active].note = e.target.value;
      save();
      return;
    }
    if (e.target.matches('[data-entry-field]')) {
      stageEdit(e.target);
      panelState.profile.refreshOffer();
    }
  });
  function commitEdit() {
    editing = null;
  }
  panelState.lifetime.listen(window, 'pagehide', commitEdit);
  let deleting = -1,
    eraseOrigin = null;
  function askErase(i, origin) {
    if (!isDraft(i)) return;
    deleting = i;
    eraseOrigin = origin;
    $('#eraseCopy').textContent =
      'O rascunho de ' +
      jobs[i].company +
      ' e o conteúdo das versões anteriores serão eliminados. A vaga, as vagas guardadas, as notas e as datas do histórico mantêm-se.';
    modalIn(eraseBox);
  }
  eraseBox.onclose = () => {
    const target = eraseOrigin?.isConnected
      ? eraseOrigin
      : panelState.session.active >= 0
        ? $('#actions .primary')
        : stream.querySelector('.activeLane button') || panelState.navigation.pagesButton;
    focusOn(target);
    deleting = -1;
    eraseOrigin = null;
  };
  $('#eraseYes').onclick = () => {
    const i = deleting;
    if (i < 0 || !isDraft(i)) return;
    if (i === panelState.session.active) editing = null;
    const f = records[i].flow;
    logEvent(i, 'erase');
    for (const event of f.events) event.packet = { v: event.packet.v };
    f.approved = null;
    delete f.reviewed;
    f.packet = null;
    changePhase(i, 0);
    save();
    modalOut(eraseBox);
    if (i === panelState.session.active && panelState.session.page === 'tasks') {
      closeDetail(false);
      renderList(true);
    } else if (i === panelState.session.active) go('job');
    else renderList(true);
    announce('Rascunho apagado. A vaga mantém-se por decidir.');
  };

  return {
    viewTabs,
    nextStep,
    get inspection() {
      return inspection;
    },
    set inspection(value) {
      inspection = value;
    },
    get eventFocus() {
      return eventFocus;
    },
    set eventFocus(value) {
      eventFocus = value;
    },
    isDraft,
    tracking,
    reviewActions,
    refreshTracking,
    connectReview,
    moveReading,
    advanceSteps,
    commitEdit,
    returnToCurrent,
    askErase,
    prepare,
    confirmReview,
    get editing() {
      return editing;
    },
    set editing(value) {
      editing = value;
    },
    when,
    eventNames,
    eventMeta,
    stageEdit,
  };
}
