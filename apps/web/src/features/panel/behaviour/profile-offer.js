export function bindProfileOffer(panelState) {
  const { $, focusOn, announce, readSaved } = panelState.dom;
  const { profileKey, activeFields, profileForField } = panelState.forms;
  const { isDraft, commitEdit, stageEdit } = panelState.drafts;
  const { jobs } = panelState.catalog;
  const { records, idx } = panelState.session;
  // Um rascunho existente só é alterado por ação expressa, no editor da vaga.
  function eligibleBlanks() {
    if (
      panelState.session.active < 0 ||
      panelState.session.view !== 'track' ||
      panelState.drafts.inspection ||
      panelState.drafts.eventFocus !== null ||
      !isDraft(panelState.session.active) ||
      !$('#fillOffer')
    )
      return [];
    const profile = readSaved(profileKey);
    const fields = [];
    for (const field of activeFields(jobs[panelState.session.active])) {
      if (!field.profile) continue;
      const value = profileForField(field, profile);
      const el = $('#entry-' + field.id);
      if (
        value &&
        el &&
        !el.value.trim() &&
        !records[panelState.session.active].flow.packet.values[field.id]?.trim()
      )
        fields.push({ el, value, label: field.label });
    }
    return fields;
  }
  function refreshOffer() {
    const offer = $('#fillOffer');
    if (!offer) return;
    const fields = eligibleBlanks();
    offer.hidden = !fields.length;
    $('#fillNames').textContent = fields.length
      ? 'Do perfil · ' +
        fields.map((f) => f.label).join(', ') +
        (idx(panelState.session.active) === 2 ? '. Exige nova aprovação.' : '')
      : '';
  }
  $('#content').addEventListener('click', (e) => {
    if (!e.target.closest('#fillProfile')) return;
    const fields = eligibleBlanks();
    if (!fields.length) {
      refreshOffer();
      return;
    }
    const wasApproved = idx(panelState.session.active) === 2;
    commitEdit();
    for (const { el, value } of fields) {
      el.value = value;
      stageEdit(el);
    }
    commitEdit();
    refreshOffer();
    fields[0].el.scrollIntoView({ block: 'nearest' });
    focusOn(fields[0].el);
    announce(
      'Dados do perfil aplicados aos campos vazios.' +
        (wasApproved ? ' É necessária uma nova aprovação.' : ''),
    );
  });

  return { refreshOffer };
}
