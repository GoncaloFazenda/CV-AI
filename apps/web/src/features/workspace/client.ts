import {
  errorResponse,
  jobResponse,
  jobsResponse,
  messages,
  profileResponse,
  type ErrorCode,
  type Job,
  type JobChange,
  type NewJob,
  type Profile,
} from '@cv-ai/contracts';
import type { ZodType } from 'zod';

export interface WorkspaceClient {
  list(): Promise<Job[]>;
  add(input: NewJob): Promise<Job>;
  change(id: string, input: JobChange): Promise<Job>;
  getProfile(): Promise<Profile>;
  updateProfile(input: Profile): Promise<Profile>;
}

export class RequestError extends Error {
  constructor(
    readonly code: ErrorCode,
    message = messages[code],
  ) {
    super(message);
  }
}

async function request<T>(path: string, schema: ZodType<T>, method = 'GET', body?: unknown) {
  try {
    const response = await fetch('/api/v1/' + path, {
      method,
      cache: 'no-store',
      credentials: 'same-origin',
      signal: AbortSignal.timeout(15000),
      ...(body === undefined
        ? {}
        : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
    const data: unknown = await response.json();
    if (!response.ok) {
      const error = errorResponse.safeParse(data);
      // Display only known messages. An upstream proxy may echo private input.
      throw new RequestError(error.success ? error.data.error.code : 'unexpected');
    }
    const result = schema.safeParse(data);
    if (!result.success) throw new RequestError('unexpected');
    return result.data;
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError('unavailable');
  }
}

export const accountClient: WorkspaceClient = {
  async list() {
    return (await request('jobs', jobsResponse)).jobs;
  },
  async add(job) {
    return (await request('jobs', jobResponse, 'POST', job)).job;
  },
  async change(id, change) {
    return (await request('jobs/' + encodeURIComponent(id), jobResponse, 'PATCH', change)).job;
  },
  async getProfile() {
    return (await request('profile', profileResponse)).profile;
  },
  async updateProfile(profile) {
    return (await request('profile', profileResponse, 'PUT', profile)).profile;
  },
};
