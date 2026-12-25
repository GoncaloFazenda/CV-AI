import { jobResponse, jobsResponse, newJob } from '@cv-ai/contracts';
import { ApiError, handle, readBody } from '../../../../server/api';

export function GET(request: Request) {
  return handle(request, jobsResponse, async () => async (store) => ({ jobs: await store.list() }));
}

export function POST(request: Request) {
  return handle(
    request,
    jobResponse,
    async () => {
      const input = await readBody(request, newJob);
      return async (store) => {
        const job = await store.add(input);
        if (!job) throw new ApiError('duplicate');
        return { job };
      };
    },
    201,
  );
}
