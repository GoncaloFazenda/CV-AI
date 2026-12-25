import { profileFields } from './profile-fields';
export function bindForms(panelState) {
  const { jobs } = panelState.catalog;
  const { profileKey, profileSchema, profileProblem, ownProfile, profileForField } =
    profileFields(panelState);
  const canonicalForm = 'https://job-boards.greenhouse.io/canonical/jobs/5150422';
  const formSchemas = {
    'buzzvel-front-end-developer': [
      ['fullName', 'Nome completo', 'text', null, 'fullName'],
      ['email', 'Email', 'email', null, 'email'],
      ['phone', 'Telefone', 'tel', null, 'phone'],
      ['linkedin', 'LinkedIn', 'url', null],
      ['github', 'GitHub', 'url', false, 'github'],
      ['origin', 'Como soubeste da Buzzvel?', 'text', null],
      ['consent', 'Consentimento para partilhar os contactos com a Buzzvel', 'portal', null],
    ],
    'nexorlio-junior-full-stack-developer': [
      ['fullName', 'Nome completo', 'text', true, 'fullName'],
      ['email', 'Email', 'email', true, 'email'],
      ['phone', 'Telefone', 'tel', true, 'phone'],
      ['linkedin', 'LinkedIn', 'url', false],
      ['location', 'Cidade e país', 'text', true],
      ['zone', 'Fuso horário', 'text', true],
      ['availability', 'Disponibilidade para horários dos EUA e da Europa', 'text', true],
      ['rate', 'Valor por hora pretendido', 'text', true],
      ['video', 'Ligação para o vídeo de apresentação', 'url', true],
      ['resume', 'Ligação para o CV', 'url', false],
      ['message', 'Mensagem', 'textarea', false],
    ],
    'canonical-web-5150422': [
      ['firstName', 'Nome próprio', 'text', true, 'firstName'],
      ['lastName', 'Apelido', 'text', true, 'lastName'],
      ['email', 'Email', 'email', true, 'email'],
      ['phone', 'Telefone', 'tel', false, 'phone'],
      ['site', 'Site pessoal', 'url', false],
      ['linkedin', 'LinkedIn', 'url', false],
      ['github', 'GitHub', 'url', false, 'github'],
      ['resume', 'CV', 'document', true],
      ['authorship', 'Declaração de autoria própria, sem IA', 'portal', true],
      ['project', 'Projeto em produção ou contributo para uma biblioteca web', 'personal', true],
      ['experience', 'Experiência com JavaScript, TypeScript e Flutter', 'personal', true],
      [
        'school',
        'Resultados de matemática e língua materna no secundário e respetiva justificação',
        'personal',
        true,
      ],
      ['degree', 'Resultado da licenciatura e sistema de classificação', 'personal', true],
      ['travel', 'Disponibilidade para os encontros presenciais', 'portal', true],
      ['privacy', 'Leitura e aceitação das condições de privacidade', 'portal', true],
      ['workCountry', 'País onde trabalhas atualmente', 'personal', true],
      [
        'employers',
        'Número de empresas após a licenciatura nos últimos dez anos',
        'personal',
        true,
      ],
    ],
  };
  for (const job of jobs) {
    const source = job.ownWords ? canonicalForm : job.source.url;
    job.fields = (formSchemas[job.id] || []).map(
      ([id, label, type, required, profile, phoneFormat]) => ({
        id,
        label,
        type,
        required,
        source,
        profile,
        phoneFormat,
        atPortal: ['portal', 'personal', 'document'].includes(type),
      }),
    );
  }
  function packetFor(j, v, old) {
    const values = {};
    for (const field of j.fields) {
      if (field.atPortal) continue;
      let value = '';
      if (old) value = old.values?.[field.id] ?? (field.id === 'message' ? old.text || '' : '');
      else if (field.profile) value = profileForField(field);
      values[field.id] = typeof value === 'string' ? value : '';
    }
    // Conservar a referência de uma preparação manual anterior à mudança de portal.
    const url =
      !j.fields.length && old?.url && old.url === j.source.previousUrl ? old.url : j.source.url;
    return { v, url, source: j.fields[0]?.source || url, values };
  }
  function activeFields(j) {
    return j.fields.filter((field) => !field.atPortal);
  }
  function hasLocalForm(j) {
    return j.fields.some((field) => !field.atPortal);
  }
  function equalPacket(a, b) {
    return !!a && !!b && JSON.stringify(a) === JSON.stringify(b);
  }
  function fieldProblem(field, value) {
    const clean = value.trim();
    if (!clean) return field.required === true ? 'Em falta' : '';
    if (field.type === 'url') {
      try {
        if (!['http:', 'https:'].includes(new URL(clean).protocol)) return 'Usa http ou https';
      } catch {
        return 'Verifica a ligação';
      }
    }
    if (field.type === 'email' && !/^[^\s@]+@[^\s@]+$/.test(clean)) return 'Verifica o email';
    return '';
  }
  function packetValid(j, p) {
    return (
      !!p &&
      p.url === j.source.url &&
      p.source === j.fields[0]?.source &&
      hasLocalForm(j) &&
      activeFields(j).every((f) => !fieldProblem(f, p.values?.[f.id] || ''))
    );
  }

  return {
    packetFor,
    equalPacket,
    packetValid,
    hasLocalForm,
    activeFields,
    fieldProblem,
    profileSchema,
    profileProblem,
    profileKey,
    ownProfile,
    profileForField,
  };
}
