import { connectionUrl } from '../../apps/web/src/server/db/connection-url';

test('a base de teste em loopback pode usar a ligação local do PGlite', () => {
  const url = 'postgres://cv_ai_web@127.0.0.1:3220/postgres';
  expect(connectionUrl(url)).toBe(url);
});

test('as ligações externas pedem verificação completa sem perder a referência da CA', () => {
  const url = new URL(
    connectionUrl(
      'postgresql://db.example.org:6543/postgres?sslrootcert=ca.crt&sslmode=require&ssl=false',
    ),
  );
  expect(url.searchParams.get('sslmode')).toBe('verify-full');
  expect(url.searchParams.get('sslrootcert')).toBe('ca.crt');
  expect(url.searchParams.has('ssl')).toBe(false);
  expect(connectionUrl('postgres://db.example.org/postgres')).toContain('sslmode=verify-full');
});

test('a validação de uma configuração inválida não expõe o valor recebido', () => {
  expect(() => connectionUrl('https://example.org')).toThrow(
    'URL de ligação ao Postgres inválido.',
  );
  expect(() => connectionUrl('incorrect-value')).toThrow('URL de ligação ao Postgres inválido.');
});
