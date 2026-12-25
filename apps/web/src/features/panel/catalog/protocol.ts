/* Dados editoriais adicionais, sem acesso ao perfil ou às candidaturas.
   Só aceitar referências de anúncios em caminhos públicos conhecidos. */
export class EditionError extends Error {}
export const maxBytes = 1_800_000;
export const dataKey = 'cv-ai-local-editions-v1';
export const publicPaths = {
  'himalayas.app': /^\/companies\/[\w-]+\/jobs\/[\w-]+$/,
  'buzzvel.com': /^\/careers\/[\w-]+$/,
  'canonical.com': /^\/careers\/\d+\/[\w-]+$/,
  'www.nexorlio.com': /^\/careers\/[\w-]+$/,
  'careers.spacelift.io': /^\/jobs\/\d+-[\w-]+(?:\/applications\/new)?$/,
  'jobs.ashbyhq.com': /^\/[\w-]+\/[a-f0-9-]{36}(?:\/application)?$/i,
  'api.ashbyhq.com': /^\/posting-api\/job-board\/[\w-]+$/,
  'pt.linkedin.com': /^\/jobs\/view\/[\w-]*\d+$/,
  'job-boards.greenhouse.io': /^\/[\w-]+\/jobs\/\d+$/,
  'apply.workable.com': /^\/[\w-]+\/j\/[a-z0-9]+$/i,
  'occ.pt': /^\/pt-pt\/noticias\/[\w-]+$/,
  'www.occ.pt': /^\/sites\/default\/files\/public\/\d{4}-\d\d\/[\w-]+\.pdf$/,
};
