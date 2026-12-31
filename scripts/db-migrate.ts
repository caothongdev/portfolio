/**
 * Apply pending SQL migrations from db/migrations to the Neon database.
 *
 * Usage:
 *   bun run db:migrate
 *
 * Uses the direct (non-pooled) connection string from DATABASE_URL_UNPOOLED,
 * falling back to DATABASE_URL, because DDL can require session state.
 */
import dotenv from "dotenv";
import { Client } from "pg";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

dotenv.config({ path: ".env.local", quiet: true });
dotenv.config({ path: ".env", quiet: true });

function fail(message: string): never {
  console.error(`Error: ${message}`);
  process.exit(1);
}

const connectionString =
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!connectionString) {
  fail(
    "DATABASE_URL_UNPOOLED or DATABASE_URL must be set (in .env.local or the environment)."
  );
}

const migrationsDir = join(process.cwd(), "db", "migrations");

async function main() {
  const client = new Client({ connectionString });
  await client.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    const { rows } = await client.query<{ version: string }>(
      "SELECT version FROM schema_migrations"
    );
    const applied = new Set(rows.map((row) => row.version));

    const files = readdirSync(migrationsDir)
      .filter((file) => file.endsWith(".sql"))
      .sort();

    let count = 0;

    for (const file of files) {
      if (applied.has(file)) continue;

      const sql = readFileSync(join(migrationsDir, file), "utf8");

      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query(
          "INSERT INTO schema_migrations (version) VALUES ($1)",
          [file]
        );
        await client.query("COMMIT");
        console.log(`Applied ${file}`);
        count += 1;
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }

    console.log(
      count === 0 ? "Database is up to date." : `Applied ${count} migration(s).`
    );
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  fail(message);
});
