import { createServer } from 'node:http';
import { once } from 'node:events';
import { alice, bob } from './postgres';

export async function startProvider(appOrigin: string) {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const cookie = req.headers.cookie ?? '';
    const session = '__Secure-neon-auth.session_token';
    const flags = '; HttpOnly; Secure; SameSite=Lax; Path=/';
    res.setHeader('content-type', 'application/json');
    if (url.pathname === '/sign-in/social' && req.method === 'POST') {
      let raw = '';
      for await (const chunk of req) raw += chunk;
      const body = JSON.parse(raw);
      if (body.provider === 'google' && body.callbackURL === appOrigin + '/vagas') {
        res.setHeader('set-cookie', '__Secure-neon-auth.session_challenge=test' + flags);
        res.end(
          JSON.stringify({ url: 'http://' + req.headers.host + '/authorize', redirect: false }),
        );
        return;
      }
    }
    if (url.pathname === '/authorize') {
      res.writeHead(302, { location: appOrigin + '/vagas?neon_auth_session_verifier=example' });
      res.end();
      return;
    }
    if (url.pathname === '/get-session') {
      const exchange =
        url.searchParams.get('neon_auth_session_verifier') === 'example' &&
        cookie.includes('session_challenge=test');
      if (exchange) res.setHeader('set-cookie', session + '=example-alice-token' + flags);
      const id =
        exchange || cookie.includes(session + '=example-alice-token')
          ? alice
          : cookie.includes(session + '=example-bob-token')
            ? bob
            : null;
      res.end(
        JSON.stringify(
          id
            ? {
                user: {
                  id,
                  createdAt: new Date(),
                  updatedAt: new Date(),
                  email: 'user@example.invalid',
                  name: 'Test',
                },
                session: {
                  createdAt: new Date(),
                  updatedAt: new Date(),
                  id: 'session',
                  userId: id,
                  expiresAt: new Date(Date.now() + 3600000).toISOString(),
                },
              }
            : null,
        ),
      );
      return;
    }
    if (url.pathname === '/sign-out') {
      res.setHeader('set-cookie', [
        session + '=' + flags + '; Max-Age=0',
        '__Secure-neon-auth.session_data=' + flags + '; Max-Age=0',
      ]);
      res.end(JSON.stringify({ success: true }));
      return;
    }
    res.writeHead(401);
    res.end('{}');
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Servidor de teste indisponível.');
  return { server, url: 'http://127.0.0.1:' + address.port };
}
