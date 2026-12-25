import { oauth } from '../../../server/auth/actions';

export function POST(request: Request) {
  return oauth(request, 'logout');
}
