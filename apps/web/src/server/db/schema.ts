import { sql } from 'drizzle-orm';
import {
  check,
  integer,
  pgPolicy,
  pgRole,
  pgSchema,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';

export const space = pgSchema('cv_ai');
const web = pgRole('cv_ai_web').existing();
// Neon owns this table. It must not be managed by the application's migrations.
const users = pgSchema('neon_auth').table('user', { id: uuid().primaryKey() });
const owner = () =>
  uuid('owner_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' });
const technologies = () =>
  text()
    .array()
    .notNull()
    .default(sql`'{}'::text[]`);
const location = () => varchar({ length: 120 }).notNull().default('');

function ownRows(name: string, column: AnyPgColumn) {
  const allowed = sql`${column} = (select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid)`;
  return pgPolicy(name, { for: 'all', to: web, using: allowed, withCheck: allowed });
}

export const profiles = space
  .table(
    'profiles',
    {
      ownerId: owner().primaryKey(),
      name: varchar({ length: 120 }).notNull(),
      role: varchar({ length: 120 }).notNull().default(''),
      location: location(),
      technologies: technologies(),
    },
    (t) => [
      ownRows('own_profile', t.ownerId),
      check('non_empty_name', sql`length(trim(${t.name})) > 0`),
    ],
  )
  .enableRLS();

export const workMode = space.enum('work_mode', ['remote', 'hybrid', 'onsite', 'unknown']);

export const jobs = space
  .table(
    'jobs',
    {
      id: uuid().primaryKey().defaultRandom(),
      ownerId: owner(),
      title: varchar({ length: 120 }).notNull(),
      company: varchar({ length: 120 }).notNull(),
      location: location(),
      workMode: workMode('work_mode').notNull(),
      salary: varchar({ length: 120 }),
      url: text(),
      description: text().notNull().default(''),
      technologies: technologies(),
      createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
      savedAt: timestamp('saved_at', { withTimezone: true }),
      readAt: timestamp('read_at', { withTimezone: true }),
      rating: integer(),
    },
    (t) => [
      ownRows('own_jobs', t.ownerId),
      uniqueIndex('unique_source_per_owner').on(t.ownerId, t.url),
      check('rating_range', sql`${t.rating} between 1 and 5`),
      check('description_length', sql`length(${t.description}) <= 8000`),
    ],
  )
  .enableRLS();
