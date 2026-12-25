import { messages, type ErrorCode } from '@cv-ai/contracts';
import type { ZodType } from 'zod';

export class ApiError extends Error {
  constructor(readonly code: ErrorCode) {
    super(messages[code]);
  }
}

export function validate<T>(schema: ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) throw new ApiError('invalid_request');
  return result.data;
}

export async function readBody<T>(request: Request, schema: ZodType<T>) {
  const invalid = new ApiError('invalid_request');
  if (request.headers.get('content-type')?.split(';')[0]?.trim() !== 'application/json')
    throw invalid;
  const reader = request.body?.getReader();
  if (!reader) throw invalid;
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let body = '';
  let size = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 65536) {
        await reader.cancel();
        throw invalid;
      }
      body += decoder.decode(value, { stream: true });
    }
    return validate(schema, JSON.parse(body + decoder.decode()));
  } catch {
    throw invalid;
  }
}
