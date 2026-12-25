import { createServer } from 'node:http';
import { once } from 'node:events';
import { alice, bob } from './postgres';

// This is a local HTTP double for the provider. Never started by the app or deployed.
export async function startProvider(appOrigin: string) {
  const example = (id: string) => ({
    id,
    aud: 'authenticated',
    role: 'authenticated',
    email: (id === alice ? 'alice' : 'bob') + '@example.invalid',
    app_metadata: { provider: 'google' },
    user_metadata: {},
    created_at: '2026-01-01T00:00:00.000Z',
  });
  const server = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    res.setHeader('content-type', 'application/json');
    const invalid = () => {
      res.writeHead(401);
      res.end(JSON.stringify({ message: 'Session missing', code: 'session_not_found' }));
    };
    if (
      url.pathname === '/auth/v1/authorize' &&
      url.searchParams.get('provider') === 'google' &&
      url.searchParams.get('redirect_to') === appOrigin + '/auth/callback' &&
      url.searchParams.has('code_challenge')
    ) {
      res.writeHead(303, { location: appOrigin + '/auth/callback?code=example-alice' });
      res.end();
      return;
    }
    if (url.pathname === '/auth/v1/token' && url.searchParams.get('grant_type') === 'pkce') {
      let body = '';
      for await (const chunk of req) body += chunk;
      try {
        const data = JSON.parse(body);
        if (data.auth_code !== 'example-alice' || !data.code_verifier) return invalid();
        res.end(
          JSON.stringify({
            access_token: 'example-alice-token',
            token_type: 'bearer',
            expires_in: 3600,
            refresh_token: 'example-refresh',
            user: example(alice),
          }),
        );
      } catch {
        invalid();
      }
      return;
    }
    if (url.pathname === '/auth/v1/user') {
      const id =
        req.headers.authorization === 'Bearer example-alice-token'
          ? alice
          : req.headers.authorization === 'Bearer example-bob-token'
            ? bob
            : null;
      if (!id) return invalid();
      res.end(JSON.stringify(example(id)));
      return;
    }
    if (url.pathname === '/auth/v1/logout') {
      res.writeHead(204);
      res.end();
      return;
    }
    invalid();
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Servidor de teste indisponível.');
  return { server, url: 'http://127.0.0.1:' + address.port };
}
