/**
 * Create or update the portfolio admin account.
 *
 * Usage:
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD="strong-password" bun run admin:create
 *
 * Optional:
 *   ADMIN_NAME="Your Name"
 *
 * This script connects to the server-side Postgres database (Neon) using
 * DATABASE_URL and hashes the password with bcrypt before writing it to the
 * `users` table. Admin accounts are never seeded from SQL.
 */
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { Client } from "pg";

dotenv.config({ path: ".env.local", quiet: true });
dotenv.config({ path: ".env", quiet: true });

function fail(message: string): never {
  console.error(`Error: ${message}`);
  process.exit(1);
}

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD ?? "";
const name = process.env.ADMIN_NAME?.trim() || "Admin";

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  fail("ADMIN_EMAIL must be set to a valid email address.");
}

if (password.length < 12) {
  fail("ADMIN_PASSWORD must be at least 12 characters long.");
}

if (
  !/[A-Z]/.test(password) ||
  !/[a-z]/.test(password) ||
  !/[0-9]/.test(password)
) {
  fail(
    "ADMIN_PASSWORD must contain at least one uppercase letter, one lowercase letter, and one number."
  );
}

if (password.toLowerCase().includes("admin") || password.includes("password")) {
  fail("ADMIN_PASSWORD is too predictable. Choose a different password.");
}

const connectionString =
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!connectionString) {
  fail(
    "DATABASE_URL_UNPOOLED or DATABASE_URL must be set (in .env.local or the environment)."
  );
}

const client = new Client({ connectionString });

async function main() {
  await client.connect();

  try {
    const existing = await client.query<{ id: string }>(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );

    const passwordHash = await bcrypt.hash(password, 12);

    if (existing.rows[0]) {
      await client.query(
        `UPDATE users
         SET password_hash = $1, name = $2, role = 'admin'
         WHERE id = $3`,
        [passwordHash, name, existing.rows[0].id]
      );

      console.log(`Updated admin account: ${email}`);
      return;
    }

    await client.query(
      `INSERT INTO users (email, password_hash, name, role)
       VALUES ($1, $2, $3, 'admin')`,
      [email, passwordHash, name]
    );

    console.log(`Created admin account: ${email}`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  fail(message);
});
