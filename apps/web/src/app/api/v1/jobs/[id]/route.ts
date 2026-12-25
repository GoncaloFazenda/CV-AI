import { changeJob, jobId, jobResponse } from '@cv-ai/contracts';
import { ApiError, handle, readBody, validate } from '../../../../../server/api';

export function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  return handle(request, jobResponse, async () => {
    const id = validate(jobId, (await context.params).id);
    const change = await readBody(request, changeJob);
    return async (store) => {
      const job = await store.change(id, change);
      if (!job) throw new ApiError('not_found');
      return { job };
    };
  });
}
