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
    const auth = serverAuth(settings);
    if (action === 'login') {
      const { data, error } = await auth.signIn.social({
        provider: 'google',
        callbackURL: settings.origin + '/vagas',
        errorCallbackURL: settings.origin + '/inicio?login=callback',
        disableRedirect: true,
      });
      if (error || !data?.url || new URL(data.url).origin !== new URL(settings.url).origin)
        return destination('/inicio?login=unavailable');
      return destination(data.url);
    }
    if (action === 'logout') {
      const { error } = await auth.signOut();
      return destination(error ? '/vagas?login=logout' : '/');
    }
    return destination('/?login=callback');
  } catch {
    return destination(action === 'logout' ? '/vagas?login=logout' : '/?login=unavailable');
  }
}
