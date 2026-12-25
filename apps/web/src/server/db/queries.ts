import { and, desc, eq, sql } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import type { Job, JobChange, NewJob, Profile } from '@cv-ai/contracts';
import { normalizeJob, uniqueTags } from '@cv-ai/core';
import { jobs, profiles } from './schema';

type Database = PgDatabase<PgQueryResultHKT>;
type StoredJob = typeof jobs.$inferSelect;

// Only these fields can leave the storage layer. Never serialise the owner's UUID.
function toJob(row: StoredJob): Job {
  return {
    id: row.id,
    title: row.title,
    company: row.company,
    location: row.location,
    workMode: row.workMode,
    salary: row.salary,
    url: row.url,
    description: row.description,
    technologies: row.technologies,
    createdAt: row.createdAt.toISOString(),
    readAt: row.readAt?.toISOString() ?? null,
    savedAt: row.savedAt?.toISOString() ?? null,
    rating: row.rating,
  };
}

export function queries(db: Database, ownerId: string) {
  return {
    async profile(): Promise<Profile> {
      const [row] = await db.select().from(profiles).where(eq(profiles.ownerId, ownerId));
      if (!row) return { name: 'O meu perfil', role: '', location: '', technologies: [] };
      return {
        name: row.name,
        role: row.role,
        location: row.location,
        technologies: row.technologies,
      };
    },
    async updateProfile(input: Profile) {
      const fields = { ...input, technologies: uniqueTags(input.technologies) };
      await db
        .insert(profiles)
        .values({ ...fields, ownerId })
        .onConflictDoUpdate({ target: profiles.ownerId, set: fields });
      return fields;
    },
    async list() {
      const rows = await db
        .select()
        .from(jobs)
        .where(eq(jobs.ownerId, ownerId))
        .orderBy(desc(jobs.createdAt));
      return rows.map(toJob);
    },
    async add(input: NewJob) {
      const [row] = await db
        .insert(jobs)
        .values({ ...normalizeJob(input), ownerId })
        .onConflictDoNothing({ target: [jobs.ownerId, jobs.url] })
        .returning();
      return row ? toJob(row) : null;
    },
    async change(id: string, input: JobChange) {
      // Write only fields present in the request. Reopening preserves the first read.
      const [row] = await db
        .update(jobs)
        .set({
          readAt:
            input.read === undefined
              ? undefined
              : input.read
                ? sql`coalesce(${jobs.readAt}, now())`
                : null,
          savedAt:
            input.saved === undefined
              ? undefined
              : input.saved
                ? sql`coalesce(${jobs.savedAt}, now())`
                : null,
          rating: input.rating,
        })
        .where(and(eq(jobs.ownerId, ownerId), eq(jobs.id, id)))
        .returning();
      return row ? toJob(row) : null;
    },
  };
}

export type UserStore = ReturnType<typeof queries>;

export async function withUser<T>(
  db: Database,
  verifiedId: string,
  run: (store: UserStore) => Promise<T>,
) {
  return db.transaction(async (tx) => {
    const [role] = await tx
      .select({ name: sql<string>`rolname`, bypass: sql<boolean>`rolsuper OR rolbypassrls` })
      .from(sql`pg_catalog.pg_roles`)
      .where(sql`rolname = current_user`);
    if (role?.name !== 'cv_ai_web' || role.bypass) throw new Error('Invalid runtime DB role');
    // true makes both settings local to this transaction, even on pooled connections.
    await tx.execute(sql`select set_config('request.jwt.claim.sub',${verifiedId},true),
       set_config('request.jwt.claims',${JSON.stringify({ sub: verifiedId })},true)`);
    return run(queries(tx, verifiedId));
  });
}
