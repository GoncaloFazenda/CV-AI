-- No password in migrations. A database operator enables LOGIN separately.
CREATE ROLE cv_ai_web NOLOGIN NOINHERIT NOCREATEDB NOCREATEROLE;
--> statement-breakpoint
CREATE SCHEMA "cv_ai";
--> statement-breakpoint
CREATE TYPE "cv_ai"."work_mode" AS ENUM('remote', 'hybrid', 'onsite', 'unknown');--> statement-breakpoint
CREATE TABLE "cv_ai"."jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"title" varchar(120) NOT NULL,
	"company" varchar(120) NOT NULL,
	"location" varchar(120) DEFAULT '' NOT NULL,
	"work_mode" "cv_ai"."work_mode" NOT NULL,
	"salary" varchar(120),
	"url" text,
	"description" text DEFAULT '' NOT NULL,
	"technologies" text[] DEFAULT '{}'::text[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"saved_at" timestamp with time zone,
	"read_at" timestamp with time zone,
	"rating" integer,
	CONSTRAINT "rating_range" CHECK ("cv_ai"."jobs"."rating" between 1 and 5),
	CONSTRAINT "description_length" CHECK (length("cv_ai"."jobs"."description") <= 8000)
);
--> statement-breakpoint
ALTER TABLE "cv_ai"."jobs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "cv_ai"."profiles" (
	"owner_id" uuid PRIMARY KEY NOT NULL,
	"name" varchar(120) NOT NULL,
	"role" varchar(120) DEFAULT '' NOT NULL,
	"location" varchar(120) DEFAULT '' NOT NULL,
	"technologies" text[] DEFAULT '{}'::text[] NOT NULL,
	CONSTRAINT "non_empty_name" CHECK (length(trim("cv_ai"."profiles"."name")) > 0)
);
--> statement-breakpoint
ALTER TABLE "cv_ai"."profiles" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "cv_ai"."jobs" ADD CONSTRAINT "jobs_owner_id_user_id_fk" FOREIGN KEY ("owner_id") REFERENCES "neon_auth"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cv_ai"."profiles" ADD CONSTRAINT "profiles_owner_id_user_id_fk" FOREIGN KEY ("owner_id") REFERENCES "neon_auth"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "unique_source_per_owner" ON "cv_ai"."jobs" USING btree ("owner_id","url");--> statement-breakpoint
CREATE POLICY "own_jobs" ON "cv_ai"."jobs" AS PERMISSIVE FOR ALL TO "cv_ai_web" USING ("cv_ai"."jobs"."owner_id" = (select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid)) WITH CHECK ("cv_ai"."jobs"."owner_id" = (select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid));--> statement-breakpoint
CREATE POLICY "own_profile" ON "cv_ai"."profiles" AS PERMISSIVE FOR ALL TO "cv_ai_web" USING ("cv_ai"."profiles"."owner_id" = (select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid)) WITH CHECK ("cv_ai"."profiles"."owner_id" = (select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid));
--> statement-breakpoint
ALTER TABLE cv_ai.jobs FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE cv_ai.profiles FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
REVOKE ALL ON SCHEMA cv_ai FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON ALL TABLES IN SCHEMA cv_ai FROM PUBLIC;
--> statement-breakpoint
GRANT USAGE ON SCHEMA cv_ai TO cv_ai_web;
--> statement-breakpoint
GRANT USAGE ON TYPE cv_ai.work_mode TO cv_ai_web;
--> statement-breakpoint
GRANT SELECT, INSERT ON cv_ai.jobs, cv_ai.profiles TO cv_ai_web;
--> statement-breakpoint
GRANT UPDATE (read_at, saved_at, rating) ON cv_ai.jobs TO cv_ai_web;
--> statement-breakpoint
GRANT UPDATE (name, role, location, technologies) ON cv_ai.profiles TO cv_ai_web;
