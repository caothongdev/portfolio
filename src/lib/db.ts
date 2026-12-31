import { Pool, type QueryResultRow } from "pg";
import { attachDatabasePool } from "@vercel/functions";

declare global {
  // Reuse the pool across hot reloads and serverless invocations.
  // eslint-disable-next-line no-var
  var __portfolioDbPool: Pool | undefined;
}

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("Missing DATABASE_URL environment variable");
  }

  const pool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });

  // Let Vercel Fluid compute release idle connections cleanly.
  attachDatabasePool(pool);

  return pool;
}

export function getPool(): Pool {
  if (!globalThis.__portfolioDbPool) {
    globalThis.__portfolioDbPool = createPool();
  }

  return globalThis.__portfolioDbPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  const result = await getPool().query<T>(text, params);
  return result.rows;
}

export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

// Shared column projections so responses keep the same shape as before.
export const BLOG_COLUMNS =
  "id, title, slug, description, content, image, image_alt, tags, category, status, reading_time, date, created_at, updated_at";

export const BOOK_COLUMNS =
  "id, title, author, cover_image, slug, summary, content, category, tags, rating, key_takeaways, reading_date::text AS reading_date, external_url, published, created_at, updated_at";
