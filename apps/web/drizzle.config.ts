import { loadEnvConfig } from '@next/env';
import { defineConfig } from 'drizzle-kit';
import { connectionUrl } from './src/server/db/connection-url';

loadEnvConfig(process.cwd());
const url = process.env.MIGRATION_DATABASE_URL;
if (process.argv.includes('migrate') && !url) {
  throw new Error('Define MIGRATION_DATABASE_URL apenas no ambiente de migração.');
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/server/db/schema.ts',
  schemaFilter: ['cv_ai'],
  out: './migrations',
  ...(url ? { dbCredentials: { url: connectionUrl(url) } } : {}),
  strict: true,
});
