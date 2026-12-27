import 'server-only';

export function authConfig() {
  const url = process.env.NEON_AUTH_BASE_URL;
  const key = process.env.NEON_AUTH_COOKIE_SECRET;
  const origin = process.env.APP_ORIGIN;
  if (!url || !origin || !key || !process.env.DATABASE_URL) return null;
  const app = URL.parse(origin);
  const auth = URL.parse(url);
  if (!app || !auth || app.username || app.password || auth.username || auth.password) return null;
  for (const endpoint of [app, auth]) {
    if (
      endpoint.protocol !== 'https:' &&
      !(
        endpoint.protocol === 'http:' &&
        ['127.0.0.1', 'localhost', '[::1]'].includes(endpoint.hostname)
      )
    )
      return null;
  }
  if (key.length < 32 || auth.search || auth.hash) return null;
  return {
    url: auth.href.replace(/\/$/, ''),
    key,
    origin: app.origin,
    secure: app.protocol === 'https:',
  };
}

export const privateHeaders = {
  'Cache-Control': 'private, no-cache, no-store, must-revalidate, max-age=0',
  Pragma: 'no-cache',
  Expires: '0',
};

export function allowedOrigin(request: Request, origin: string) {
  return request.headers.get('origin') === origin;
}
