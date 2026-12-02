import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

type AppDb = NeonHttpDatabase<typeof schema> | NodePgDatabase<typeof schema>;

let db: AppDb | null = null;
let pgPool: Pool | null = null;

/**
 * Lazily-initialized Drizzle client supporting both Neon HTTP (*.neon.tech)
 * and standard TCP PostgreSQL (AWS Lightsail / RDS / local Postgres).
 */
export function getDb(): AppDb {
  if (!db) {
    const url = process.env.DATABASE_URL?.trim();
    if (!url) {
      throw new Error("DATABASE_URL is not set — configure it in the server environment.");
    }
    if (url.includes(".neon.tech")) {
      db = drizzleNeon(neon(url), { schema });
    } else {
      pgPool = new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 30_000 });
      db = drizzlePg(pgPool, { schema });
    }
  }
  return db;
}
