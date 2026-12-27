import { NextResponse, type NextRequest } from 'next/server';
import { authConfig, privateHeaders } from './server/auth/config';
import { serverAuth } from './server/auth/server';

export async function proxy(request: NextRequest) {
  const settings = authConfig();
  if (!settings)
    return NextResponse.redirect(new URL('/inicio?login=config', request.url), {
      headers: privateHeaders,
    });
  try {
    const response = await serverAuth(settings).middleware({ loginUrl: '/inicio' })(request);
    for (const [key, value] of Object.entries(privateHeaders)) response.headers.set(key, value);
    return response;
  } catch {
    return NextResponse.redirect(new URL('/inicio?login=unavailable', settings.origin), {
      headers: privateHeaders,
    });
  }
}
export const config = { matcher: ['/vagas/:path*', '/conta/:path*'] };
