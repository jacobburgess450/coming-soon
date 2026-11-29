import "server-only";

import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeonHttp } from "drizzle-orm/neon-http";
import { drizzle as drizzleNodePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

export type Database = NodePgDatabase<typeof schema>;

let instance: Database | undefined;

/**
 * Returns the shared database client.
 *
 * Neon databases use Neon's HTTP driver, which suits serverless functions.
 * Any other Postgres (for example a local one) uses the standard `pg` driver.
 * Both expose the same Drizzle query API, so the cast below is safe for the
 * queries this app makes.
 */
export function getDb(): Database {
  if (instance) return instance;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Connect a Neon database to the Vercel project, " +
        "or add DATABASE_URL to .env.local for local development. See README.md.",
    );
  }

  instance = isNeonUrl(url)
    ? (drizzleNeonHttp(neon(url), { schema }) as unknown as Database)
    : drizzleNodePg(new Pool({ connectionString: url, max: 5 }), { schema });

  return instance;
}

function isNeonUrl(url: string): boolean {
  try {
    return new URL(url).hostname.endsWith(".neon.tech");
  } catch {
    return false;
  }
}
