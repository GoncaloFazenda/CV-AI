import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { authConfig } from './config';

export type AuthConfig = NonNullable<ReturnType<typeof authConfig>>;

// Called only in Route Handlers. Each request gets a fresh client and a private response.
export async function serverAuth(config: AuthConfig, useCookies = true) {
  const jar = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, secure: config.secure, sameSite: 'lax', path: '/' },
    cookies: {
      getAll: () => (useCookies ? jar.getAll() : []),
      setAll(changes) {
        if (!useCookies) return;
        for (const { name, value, options } of changes) jar.set(name, value, options);
      },
    },
  });
}
