import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { provision } from './postgres';
import { startProvider } from './provider';

const appOrigin = 'http://127.0.0.1:3219';
const { pg } = await provision();
await pg.exec('SET ROLE cv_ai_web');
const socket = new PGLiteSocketServer({ db: pg, host: '127.0.0.1', port: 3220, maxConnections: 4 });
await socket.start();
const provider = await startProvider(appOrigin);
const web = resolve('apps/web');
const child = spawn(
  process.execPath,
  [
    resolve(web, 'node_modules/next/dist/bin/next'),
    'start',
    '--hostname',
    '127.0.0.1',
    '--port',
    '3219',
  ],
  {
    cwd: web,
    stdio: 'inherit',
    windowsHide: true,
    env: {
      ...process.env,
      NEXT_TELEMETRY_DISABLED: '1',
      APP_ORIGIN: appOrigin,
      NEON_AUTH_BASE_URL: provider.url,
      NEON_AUTH_COOKIE_SECRET: 'test-only-secret-for-the-neon-auth-provider',
      DATABASE_URL: 'postgres://cv_ai_web@127.0.0.1:3220/postgres',
      MIGRATION_DATABASE_URL: '',
    },
  },
);
async function close() {
  provider.server.close();
  await socket.stop();
  await pg.close();
}
child.once('exit', (code) => {
  process.exitCode = code ?? 0;
  void close();
});
process.once('SIGINT', () => child.kill());
process.once('SIGTERM', () => child.kill());
