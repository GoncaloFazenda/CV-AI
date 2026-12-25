import 'server-only';
import { messages, accountId, type ErrorCode } from '@cv-ai/contracts';
import type { ZodType } from 'zod';
import { allowedOrigin, authConfig, privateHeaders } from './auth/config';
import { serverAuth } from './auth/server';
import { asUser } from './db';
import type { UserStore } from './db/queries';

import { ApiError } from './input';
export { readBody, validate, ApiError } from './input';

const statuses: Record<ErrorCode, number> = {
  invalid_request: 400,
  unauthorized: 401,
  forbidden: 403,
  not_found: 404,
  duplicate: 409,
  unavailable: 503,
  unexpected: 500,
};

export function failure(code: ErrorCode) {
  return Response.json(
    { error: { code, message: messages[code] } },
    { status: statuses[code], headers: privateHeaders },
  );
}

type Operation<T> = (store: UserStore) => Promise<T>;

// Read and validate request data before borrowing a connection from the pool.
export async function handle<T>(
  request: Request,
  output: ZodType<T>,
  prepare: () => Promise<Operation<T>>,
  success = 200,
) {
  const config = authConfig();
  if (!config) return failure('unavailable');
  const authorization = request.headers.get('authorization');
  const token = authorization?.match(/^Bearer (\S+)$/i)?.[1];
  if (authorization !== null && !token) return failure('unauthorized');
  if (request.method !== 'GET' && !token && !allowedOrigin(request, config.origin))
    return failure('forbidden');
  try {
    const { auth } = await serverAuth(config, !token);
    const { data, error } = await auth.getUser(token);
    if (error && (!error.status || error.status >= 500) && error.name !== 'AuthSessionMissingError')
      return failure('unavailable');
    const id = accountId.safeParse(data.user?.id);
    if (error || !id.success) return failure('unauthorized');
    const run = await prepare();
    const result = await asUser(id.data, async (store) => output.parse(await run(store)));
    return Response.json(result, { status: success, headers: privateHeaders });
  } catch (error) {
    if (error instanceof ApiError) return failure(error.code);
    // Responses and logs never include credentials, user data or SQL.
    return failure('unavailable');
  }
}
