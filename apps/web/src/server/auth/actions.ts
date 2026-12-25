import 'server-only';
import { authConfig, allowedOrigin, privateHeaders } from './config';
import { serverAuth } from './server';

export async function oauth(request: Request, action: 'login' | 'callback' | 'logout') {
  const settings = authConfig();
  if (!settings)
    return new Response('Início de sessão indisponível.', { status: 503, headers: privateHeaders });
  if (action !== 'callback' && !allowedOrigin(request, settings.origin))
    return new Response('Origem inválida.', { status: 403, headers: privateHeaders });
  const destination = (path: string) =>
    new Response(null, {
      status: 303,
      headers: { ...privateHeaders, Location: new URL(path, settings.origin).href },
    });
  try {
    const { auth } = await serverAuth(settings);
    if (action === 'login') {
      const { data, error } = await auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: settings.origin + '/auth/callback', skipBrowserRedirect: true },
      });
      if (error || !data.url || new URL(data.url).origin !== settings.url)
        return destination('/?login=unavailable');
      return destination(data.url);
    }
    if (action === 'logout') {
      const { error } = await auth.signOut({ scope: 'local' });
      return destination(error ? '/vagas?login=logout' : '/');
    }
    const code = new URL(request.url).searchParams.get('code');
    if (!code || code.length > 2048) return destination('/?login=callback');
    const { data, error } = await auth.exchangeCodeForSession(code);
    return destination(error || !data.user ? '/?login=callback' : '/vagas');
  } catch {
    return destination(action === 'logout' ? '/vagas?login=logout' : '/?login=unavailable');
  }
}
