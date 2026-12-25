// Shared by the application and Drizzle Kit. Do not include the URL in errors.
export function connectionUrl(input: string) {
  const url = URL.parse(input);
  if (!url || !url.hostname || !['postgres:', 'postgresql:'].includes(url.protocol)) {
    throw new Error('URL de ligação ao Postgres inválido.');
  }
  // Loopback permits local Postgres and the temporary test server without TLS.
  if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
    url.searchParams.delete('ssl');
    url.searchParams.set('sslmode', 'verify-full');
  }
  return url.href;
}
