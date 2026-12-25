import { oauth } from '../../../server/auth/actions';

export function GET(request: Request) {
  return oauth(request, 'callback');
}
