import { profileFields } from './profile-fields';
export function bindProfile(panelState) {
  const { $, focusOn, announce } = panelState.dom;
  const { profileSchema, profileProblem, profileKey, ownProfile } = profileFields(panelState);
  /* Perfil do utilizador neste navegador. O seletor de ficheiro é o único
   ponto de entrada. Nunca levar valores a mensagens de erro, logs ou links. */
  const profilePane = $('#applicationProfile'),
    profileInput = $('#profileFile'),
    profileStatus = $('#profileUpdate');
  const profileKeys = Object.keys(profileSchema);
  const plainObject = (v) =>
    !!v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype;
  const exactFields = (obj, keys) =>
    plainObject(obj) &&
    Object.keys(obj).length === keys.length &&
    keys.every((k) => Object.hasOwn(obj, k));
  function confirmedImport(data) {
    if (
      !exactFields(data, ['version', 'fields']) ||
      data.version !== 1 ||
      !plainObject(data.fields)
    )
      return null;
    const merged = Object.create(null);
    for (const [key, field] of Object.entries(data.fields)) {
      if (
        !Object.hasOwn(profileSchema, key) ||
        !exactFields(field, ['value', 'confirmed']) ||
        typeof field.confirmed !== 'boolean' ||
        typeof field.value !== 'string' ||
        field.value.length > profileSchema[key][2]
      )
        return null;
      if (!field.confirmed) continue;
      if (profileProblem(key, field.value)) return null;
      merged[key] = field.value.trim();
    }
    return merged;
  }
  const profileControl = (key) => $('#profile-' + key);
  let profileSession = null;
  function setProfileHint(key, problem = '', notice = '') {
    const control = profileControl(key);
    if (problem) control.setAttribute('aria-invalid', 'true');
    else control.removeAttribute('aria-invalid');
    $('#profileHint-' + key).textContent = problem || notice;
  }
  function profileButtons() {
    const dirty =
      !!profileSession &&
      profileKeys.some((key) => profileControl(key).value.trim() !== profileSession.before[key]);
    $('#undoProfile').disabled = $('#saveProfile').disabled = !dirty;
  }
  function clearProfileEditor() {
    profileSession = null;
    profileInput.value = '';
    for (const key of profileKeys) {
      profileControl(key).value = '';
      setProfileHint(key);
    }
    profileStatus.textContent = '';
    $('#profileHelp').open = $('#splitName').open = false;
  }
  function openProfileEditor() {
    if (profileSession) return;
    clearProfileEditor();
    profilePane.scrollTop = 0;
    let previous = null;
    try {
      previous = panelState.storage.getItem(profileKey);
      const saved = previous ? JSON.parse(previous) : { version: 1, fields: {} };
      if (
        !plainObject(saved) ||
        !plainObject(saved.fields) ||
        ('version' in saved && saved.version !== 1)
      )
        throw Error();
      const before = {};
      for (const key of profileKeys) {
        before[key] = ownProfile(key, saved);
        profileControl(key).value = before[key];
      }
      profileSession = { previous, before };
      $('#splitName').open = !!(before.firstName || before.lastName);
    } catch {
      profileStatus.textContent =
        'Não foi possível ler o perfil local. O conteúdo guardado foi preservado.';
    }
    for (const key of profileKeys) profileControl(key).disabled = !profileSession;
    $('#importProfile').disabled = !profileSession;
    profileButtons();
  }
  profilePane.oninput = (e) => {
    const key = e.target.dataset.profileField;
    if (!key) return;
    setProfileHint(key);
    profileStatus.textContent = '';
    profileButtons();
  };
  $('#importProfile').onclick = () => {
    profileInput.value = '';
    profileInput.click();
  };
  profileInput.onchange = async () => {
    const file = profileInput.files[0],
      session = profileSession;
    if (!file || !session) return;
    try {
      if (file.size > 16384 || !file.name.toLowerCase().endsWith('.json')) throw Error();
      const incoming = confirmedImport(JSON.parse(await file.text()));
      if (file !== profileInput.files[0] || session !== profileSession) return;
      if (!incoming) throw Error();
      let changes = 0;
      for (const [key, value] of Object.entries(incoming)) {
        const el = profileControl(key);
        if (el.value.trim() === value) continue;
        setProfileHint(key, '', el.value.trim() ? 'A substituir' : 'Do ficheiro');
        el.value = value;
        changes++;
        if ($('#profileNames').contains(el)) $('#splitName').open = true;
      }
      profileButtons();
      profileStatus.textContent = changes
        ? 'Revê os campos assinalados antes de guardar.'
        : 'Sem novos valores confirmados.';
    } catch {
      if (session === profileSession)
        profileStatus.textContent =
          'Ficheiro recusado. Confirma o formato e os campos em «Como importar».';
    } finally {
      if (session === profileSession && file === profileInput.files[0]) profileInput.value = '';
    }
    if (session === profileSession) profilePane.scrollTop = 0;
  };
  $('#undoProfile').onclick = () => {
    clearProfileEditor();
    openProfileEditor();
    focusOn($('#importProfile'));
  };
  $('#saveProfile').onclick = () => {
    if (!profileSession) return;
    const { before, previous } = profileSession;
    let first = null;
    const updates = {};
    for (const key of profileKeys) {
      const value = profileControl(key).value.trim();
      const problem = value ? profileProblem(key, value) : '';
      setProfileHint(key, problem);
      if (problem && !first) first = profileControl(key);
      if (value !== before[key]) updates[key] = value;
    }
    if (first) {
      if ($('#profileNames').contains(first)) $('#splitName').open = true;
      first.scrollIntoView({ block: 'center' });
      focusOn(first);
      announce('Revê o campo ' + first.labels[0].textContent + '.');
      return;
    }
    try {
      if (panelState.storage.getItem(profileKey) !== previous) {
        profileStatus.textContent =
          'O perfil mudou noutro separador. Cancela para rever os dados guardados.';
        profilePane.scrollTop = 0;
        return;
      }
      const saved = previous ? JSON.parse(previous) : { version: 1, fields: {} };
      saved.version = 1;
      for (const [key, value] of Object.entries(updates)) {
        if (value) saved.fields[key] = { value, confirmed: true };
        else delete saved.fields[key];
      }
      panelState.storage.setItem(profileKey, JSON.stringify(saved));
      clearProfileEditor();
      openProfileEditor();
      profileStatus.textContent =
        'Perfil guardado neste navegador. Os rascunhos existentes mantêm-se.';
      focusOn($('#importProfile'));
    } catch {
      profileStatus.textContent = 'Não foi possível guardar o perfil neste navegador.';
    }
    profilePane.scrollTop = 0;
  };
  openProfileEditor();
  const draft = panelState.profileDraft;
  if (profileSession && draft?.previous === profileSession.previous && draft) {
    for (const key of profileKeys) profileControl(key).value = draft.fields[key];
    $('#splitName').open = draft.split;
    profileButtons();
  }
  return () => {
    panelState.profileDraft = profileSession
      ? {
          previous: profileSession.previous,
          split: profilePane.querySelector('#splitName').open,
          fields: Object.fromEntries(
            profileKeys.map((key) => [key, profilePane.querySelector('#profile-' + key).value]),
          ),
        }
      : null;
    profileSession = null;
  };
}
