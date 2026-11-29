/**
 * Database tasks: apply migrations and load the initial content.
 *
 *   npm run db:migrate   apply pending migrations
 *   npm run db:seed      load the initial content (once per database)
 *   npm run db:deploy    both, with the safety checks below (runs before every build)
 *
 * Safety checks for db:deploy:
 * - On a Vercel preview build, nothing is written unless
 *   PREVIEW_DATABASE_IS_ISOLATED=true is set for the Preview environment.
 *   Only set it once previews get their own Neon branch, so a preview can
 *   never change the production database.
 * - Outside Vercel with no DATABASE_URL, it skips (the Next.js build then
 *   reports the missing database).
 */
import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

import * as schema from "../src/db/schema";
import {
  SEED_KEY,
  featuredProjectSlug,
  seedContactLinks,
  seedEducation,
  seedProfile,
  seedProjects,
} from "../src/db/seed-content";

config({ path: [".env.local", ".env"], quiet: true });

type Db = NodePgDatabase<typeof schema>;

async function runMigrations(db: Db) {
  console.log("[db] Applying migrations…");
  await migrate(db, { migrationsFolder: "drizzle" });
  console.log("[db] Migrations are up to date.");
}

async function runSeed(db: Db) {
  const [alreadySeeded] = await db
    .select()
    .from(schema.seedRuns)
    .where(eq(schema.seedRuns.key, SEED_KEY));

  if (alreadySeeded) {
    console.log(`[db] Initial content already loaded on ${alreadySeeded.appliedAt.toISOString()}. Skipping.`);
    return;
  }

  console.log("[db] Loading initial content…");
  await db.transaction(async (tx) => {
    const insertedProjects = await tx
      .insert(schema.projects)
      .values(seedProjects)
      .onConflictDoNothing({ target: schema.projects.slug })
      .returning({ id: schema.projects.id, slug: schema.projects.slug });

    const featured = insertedProjects.find((p) => p.slug === featuredProjectSlug);

    await tx
      .insert(schema.profile)
      .values({ ...seedProfile, featuredProjectId: featured?.id ?? null })
      .onConflictDoNothing({ target: schema.profile.id });

    await tx.insert(schema.education).values(seedEducation);
    await tx.insert(schema.contactLinks).values(seedContactLinks);
    await tx.insert(schema.seedRuns).values({ key: SEED_KEY });
  });
  console.log("[db] Initial content loaded.");
}

function connectionString(): string | undefined {
  // Migrations prefer a direct (unpooled) connection when Neon provides one.
  return process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
}

async function main() {
  const command = process.argv[2];
  if (!["migrate", "seed", "deploy"].includes(command ?? "")) {
    console.error("Usage: tsx scripts/db.ts <migrate|seed|deploy>");
    process.exit(1);
  }

  if (command === "deploy") {
    const vercelEnv = process.env.VERCEL_ENV;
    if (vercelEnv === "preview" && process.env.PREVIEW_DATABASE_IS_ISOLATED !== "true") {
      console.log(
        "[db] Preview build: skipping migrations and seed because PREVIEW_DATABASE_IS_ISOLATED is not 'true'. " +
          "This protects the production database. See README.md › Preview databases.",
      );
      return;
    }
    if (!connectionString()) {
      if (process.env.VERCEL) {
        console.error(
          "[db] DATABASE_URL is missing. In Vercel, open the project's Storage tab and connect the Neon database to this environment.",
        );
        process.exit(1);
      }
      console.log("[db] No DATABASE_URL set locally. Skipping database setup.");
      return;
    }
  }

  const url = connectionString();
  if (!url) {
    console.error("[db] DATABASE_URL is not set. Add it to .env.local (see .env.example).");
    process.exit(1);
  }

  const pool = new Pool({ connectionString: url, max: 1 });
  const db = drizzle(pool, { schema });
  try {
    if (command === "migrate" || command === "deploy") await runMigrations(db);
    if (command === "seed" || command === "deploy") await runSeed(db);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("[db] Failed:", error);
  process.exit(1);
});
