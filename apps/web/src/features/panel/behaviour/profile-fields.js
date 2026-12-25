import { profileSchema } from '../profile-schema';
export function profileFields(panelState) {
  const { readSaved } = panelState.dom;
  /* A fonte acompanha cada campo. null indica obrigatoriedade desconhecida.
   Só dados factuais previamente confirmados podem vir do perfil local. */
  const profileKey = 'cv-ai-local-profile-v1';
  function profileProblem(key, raw) {
    if (!Object.hasOwn(profileSchema, key) || typeof raw !== 'string') return 'Campo desconhecido';
    const value = raw.trim();
    if (!value) return 'Indica um valor';
    if (
      raw.length > profileSchema[key][2] ||
      /[<>\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(raw)
    )
      return 'Verifica o texto';
    if (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Verifica o email';
    if (
      key === 'phone' &&
      (!/^\+?[\d ()-]+$/.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g, '')))
    )
      return 'Verifica o número';
    if (
      key === 'github' &&
      !/^https:\/\/(?:www\.)?github\.com\/[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?\/?$/i.test(value)
    )
      return 'Usa a ligação HTTPS do perfil';
    return '';
  }
  function ownProfile(key, source) {
    if (!Object.hasOwn(profileSchema, key)) return '';
    const saved = source === undefined ? readSaved(profileKey) : source;
    if (saved?.version !== undefined && saved.version !== 1) return '';
    const field = saved?.fields?.[key];
    return field?.confirmed === true && !profileProblem(key, field.value) ? field.value.trim() : '';
  }
  // O formato internacional é preservado. Só um campo que já peça o
  // indicativo à parte pode optar explicitamente por um número nacional.
  function profileForField(field, saved) {
    const value = ownProfile(field.profile, saved);
    if (
      field.profile === 'phone' &&
      field.type === 'tel' &&
      field.phoneFormat === 'national-pt' &&
      /^\+351(?:[ ()-]*\d){9}$/.test(value)
    ) {
      return value.slice(4).replace(/\D/g, '');
    }
    return value;
  }
  return { profileKey, profileSchema, profileProblem, ownProfile, profileForField };
}
