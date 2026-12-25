import 'server-only';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { connectionUrl } from './connection-url';
import { withUser, type UserStore } from './queries';

const runtime = globalThis as typeof globalThis & { cvAiConnection?: ReturnType<typeof postgres> };

export async function asUser<T>(verifiedId: string, run: (store: UserStore) => Promise<T>) {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL missing');
  const connection = (runtime.cvAiConnection ??= postgres(connectionUrl(url), {
    // Drizzle decodes all column types in this schema. No second catalogue connection.
    prepare: false,
    fetch_types: false,
    max: 3,
    idle_timeout: 20,
    connect_timeout: 8,
  }));
  return withUser(drizzle(connection), verifiedId, run);
}
