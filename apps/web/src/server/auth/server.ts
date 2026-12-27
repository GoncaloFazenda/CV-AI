import 'server-only';
import { createNeonAuth } from '@neondatabase/auth/next/server';
import { cookies } from 'next/headers';
import { accountId } from '@cv-ai/contracts';
import type { authConfig } from './config';

type Settings = NonNullable<ReturnType<typeof authConfig>>;
export function serverAuth(settings: Settings) {
  return createNeonAuth({ baseUrl: settings.url, cookies: { secret: settings.key } });
}

// Check the authoritative session even after revocation. Never mix a bearer with browser cookies.
export async function verifiedOwner(settings: Settings, bearer?: string) {
  const name = '__Secure-neon-auth.session_token';
  const token = bearer ?? (await cookies()).get(name)?.value;
  if (!token || !/^[a-zA-Z0-9._~+%/=-]{1,4096}$/.test(token)) return null;
  const response = await fetch(settings.url + '/get-session?disableCookieCache=true', {
    headers: { cookie: name + '=' + token, origin: settings.origin, 'x-neon-auth-proxy': 'nextjs' },
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error('Session verification unavailable');
  const data = await response.json();
  const id = accountId.safeParse(data?.user?.id);
  return id.success &&
    data.session?.userId === id.data &&
    Date.parse(data.session.expiresAt) > Date.now()
    ? id.data
    : null;
}
