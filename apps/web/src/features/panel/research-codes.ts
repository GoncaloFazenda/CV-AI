// Single set of codes for imported files, the audit and the search log.
export const accessTypes = {
  ok: ['Consultado', 'done'],
  partial: ['Acesso parcial', 'info'],
  none: ['Sem resposta', 'wait'],
  blocked: ['Bloqueado', 'shield'],
} as const;
export const searchPhases = {
  ad: 'Anúncio',
  form: 'Formulário',
  list: 'Lista de vagas',
  spec: 'Requisitos',
} as const;
export const reasonLabels = {
  available: 'Acesso disponível',
  login: 'Pede sessão',
  restricted: 'Limite ou proteção',
  temporary: 'Falha temporária',
  unknown: 'Por confirmar',
  script: 'Requer JavaScript',
  redirect: 'Redireciona para a lista',
} as const;
export const results = {
  assess: 'A avaliar',
  added: 'Adicionada',
  duplicate: 'Duplicada',
  ineligible: 'Não elegível',
} as const;
export const canonicalUrl = (s: string) => s.replace(/\/$/, '');
export const accessLabels = {
  manual: 'Por email',
  available: 'Acesso disponível',
  login: 'Pede sessão',
  restricted: 'Limite ou proteção',
  temporary: 'Falha temporária',
  unknown: 'Por confirmar',
} as const;
export const vacancyLabels = {
  open: 'Aberta na consulta',
  unknown: 'Abertura por confirmar',
  closed: 'Encerrada',
} as const;

export type Search = {
  url: string;
  at: string;
  title: string;
  note?: string | undefined;
  phase: keyof typeof searchPhases;
  access: keyof typeof accessTypes;
  reason: keyof typeof reasonLabels;
  result?: keyof typeof results | undefined;
};
