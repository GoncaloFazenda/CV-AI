import { z } from 'zod';
import {
  changeJob,
  errorResponse,
  jobResponse,
  jobsResponse,
  newJob,
  profile,
  profileResponse,
} from './index';

function schema(type: z.ZodType) {
  const json = z.toJSONSchema(type, { target: 'draft-2020-12' });
  delete json.$schema;
  return json;
}
function json(type: z.ZodType) {
  return { 'application/json': { schema: schema(type) } };
}
function operation(
  operationId: string,
  summary: string,
  output: z.ZodType,
  input?: z.ZodType,
  code = 200,
) {
  const errors = Object.fromEntries(
    [400, 401, 403, 404, 409, 503].map((status) => [
      status,
      { description: 'Pedido recusado ou serviço indisponível', content: json(errorResponse) },
    ]),
  );
  return {
    operationId,
    summary,
    ...(input ? { requestBody: { required: true, content: json(input) } } : {}),
    responses: { [code]: { description: 'Sucesso', content: json(output) }, ...errors },
  };
}

export function openapi() {
  return {
    openapi: '3.1.0',
    info: {
      title: 'CV AI',
      version: '1.0.0',
      description:
        'Dados privados da conta autenticada. Na web, a sessão usa cookies SSR e a escrita requer a origem configurada. Clientes externos usam um token de sessão assinado do Better Auth.',
    },
    servers: [{ url: '/api/v1' }],
    security: [{ accessToken: [] }],
    components: {
      securitySchemes: {
        accessToken: { type: 'http', scheme: 'bearer', bearerFormat: 'session_token' },
      },
    },
    paths: {
      '/profile': {
        get: operation('getProfile', 'Consultar perfil', profileResponse),
        put: operation('replaceProfile', 'Substituir perfil', profileResponse, profile),
      },
      '/jobs': {
        get: operation('listJobs', 'Listar vagas', jobsResponse),
        post: operation('addJob', 'Adicionar uma vaga', jobResponse, newJob, 201),
      },
      '/jobs/{id}': {
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        patch: operation(
          'changeJob',
          'Atualizar leitura, marcação e avaliação',
          jobResponse,
          changeJob,
        ),
      },
    },
  };
}
