import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';

export const alice = 'a028536d-924a-4692-baad-cc0a5da90f92';
export const bob = 'aa278828-b379-4f4b-9ba7-954523552543';

// Only the Supabase-owned objects are doubles. Apply the actual migration to an empty database.
export async function provision() {
  const pg = new PGlite();
  await pg.exec(`
    CREATE SCHEMA auth;
    CREATE TABLE auth.users (id uuid primary key);
    INSERT INTO auth.users VALUES ('${alice}'), ('${bob}');
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE SQL STABLE AS $$
      SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
    $$;
  `);
  const db = drizzle(pg);
  await migrate(db, { migrationsFolder: 'apps/web/migrations' });
  return { pg, db };
}
