import { z } from 'zod';

export const workMode = z.enum(['remote', 'hybrid', 'onsite', 'unknown']);
export type WorkMode = z.infer<typeof workMode>;

const shortText = z
  .string()
  .trim()
  .min(1, 'Preenche este campo.')
  .max(120, 'Usa até 120 caracteres.');
const tags = z.array(z.string().trim().min(1).max(40)).max(30, 'Escolhe até 30 tecnologias.');
const timestamp = z.iso.datetime();
const source = z
  .url({ protocol: /^https$/ })
  .max(1600)
  .refine((raw) => {
    const parsed = URL.parse(raw);
    return !!parsed && !parsed.username && !parsed.password;
  }, 'Usa um endereço HTTPS sem credenciais.');

export const profile = z.strictObject({
  name: shortText,
  role: z.string().trim().max(120),
  location: z.string().trim().max(120),
  technologies: tags,
});
export type Profile = z.infer<typeof profile>;

export const newJob = z.strictObject({
  title: shortText,
  company: shortText,
  location: z.string().trim().max(120),
  workMode,
  salary: shortText.regex(/[0-9]/, 'Indica o valor publicado ou deixa em branco.').nullable(),
  url: source.nullable(),
  description: z.string().trim().max(8000, 'Usa até 8 000 caracteres.'),
  technologies: tags,
});
export type NewJob = z.infer<typeof newJob>;

export const jobId = z.uuid();
export const accountId = z.uuid();
export const rating = z.int().min(1).max(5);
export const job = newJob.extend({
  id: jobId,
  createdAt: timestamp,
  readAt: timestamp.nullable(),
  savedAt: timestamp.nullable(),
  rating: rating.nullable(),
});
export type Job = z.infer<typeof job>;

export const changeJob = z
  .strictObject({
    read: z.boolean().optional(),
    saved: z.boolean().optional(),
    rating: rating.nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, 'Escolhe uma alteração.');
export type JobChange = z.infer<typeof changeJob>;

export const jobsResponse = z.strictObject({ jobs: z.array(job) });
export const jobResponse = z.strictObject({ job });
export const profileResponse = z.strictObject({ profile });
export const errorCode = z.enum([
  'invalid_request',
  'unauthorized',
  'forbidden',
  'not_found',
  'duplicate',
  'unavailable',
  'unexpected',
]);
export type ErrorCode = z.infer<typeof errorCode>;
export const errorResponse = z.strictObject({
  error: z.strictObject({ code: errorCode, message: z.string().min(1) }),
});

export const messages: Record<ErrorCode, string> = {
  invalid_request: 'Revê os campos assinalados e tenta novamente.',
  unauthorized: 'A sessão terminou. Volta a entrar para continuar.',
  forbidden: 'Não foi possível confirmar a origem do pedido. Reabre a aplicação.',
  not_found: 'Esta vaga já não está disponível na tua lista.',
  duplicate: 'Já tens uma vaga com este endereço. Procura-a em Todas.',
  unavailable: 'Não foi possível ligar ao serviço. Tenta novamente dentro de momentos.',
  unexpected: 'A operação não ficou confirmada. Tenta novamente.',
};
