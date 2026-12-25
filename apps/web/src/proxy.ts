import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { authConfig, privateHeaders } from './server/auth/config';

export async function proxy(request: NextRequest) {
  const settings = authConfig();
  const goToLogin = (reason: string) =>
    NextResponse.redirect(
      new URL('/?login=' + reason, settings?.origin ?? request.nextUrl.origin),
      { headers: privateHeaders },
    );
  if (!settings) return goToLogin('config');
  let response = NextResponse.next({ request, headers: privateHeaders });
  const auth = createServerClient(settings.url, settings.key, {
    cookieOptions: { httpOnly: true, secure: settings.secure, sameSite: 'lax', path: '/' },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(changes, headers) {
        for (const { name, value } of changes) request.cookies.set(name, value);
        const previous = response.cookies.getAll();
        response = NextResponse.next({ request, headers: { ...privateHeaders, ...headers } });
        for (const cookie of previous) response.cookies.set(cookie);
        for (const { name, value, options } of changes) response.cookies.set(name, value, options);
      },
    },
  });
  try {
    const { data, error } = await auth.auth.getUser();
    if (error || !data.user) {
      const redirect = goToLogin('session');
      for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
      return redirect;
    }
    return response;
  } catch {
    return goToLogin('unavailable');
  }
}

// This protects navigation. Each API request verifies its own identity as well.
export const config = { matcher: ['/vagas/:path*', '/conta/:path*'] };
