import { profile, profileResponse } from '@cv-ai/contracts';
import { handle, readBody } from '../../../../server/api';

export function GET(request: Request) {
  return handle(request, profileResponse, async () => async (store) => ({
    profile: await store.profile(),
  }));
}

export function PUT(request: Request) {
  return handle(request, profileResponse, async () => {
    const input = await readBody(request, profile);
    return async (store) => ({ profile: await store.updateProfile(input) });
  });
}
