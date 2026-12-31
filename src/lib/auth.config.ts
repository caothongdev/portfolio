import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { queryOne } from "@/lib/db";
import bcrypt from "bcryptjs";
import { loginSchema } from "@/lib/validations";
import {
  clearLoginFailures,
  isLoginLocked,
  recordLoginFailure,
} from "@/lib/login-rate-limit";

// Used to equalize response time when the email does not exist.
const DUMMY_PASSWORD_HASH =
  "$2b$10$pTxw/Kk7YN6fgGTnPhj2GOir0/YmTvKKBh17zCXKjYspQkarXtZbS";

const configuredSecret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;

if (!configuredSecret && process.env.NODE_ENV !== "production") {
  console.warn(
    "[auth] NEXTAUTH_SECRET is not set. Using an insecure development-only secret. " +
      "Set NEXTAUTH_SECRET in .env.local before deploying."
  );
}

// Production requires a real secret (NextAuth will refuse to start without
// one); development falls back to a fixed value so the login page can render
// before .env.local is configured.
const authSecret =
  configuredSecret ||
  (process.env.NODE_ENV !== "production"
    ? "dev-only-insecure-auth-secret-change-me-before-production"
    : undefined);

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          const validatedFields = loginSchema.safeParse(credentials);

          if (!validatedFields.success) {
            return null;
          }

          const { email, password } = validatedFields.data;
          const normalizedEmail = email.trim().toLowerCase();

          if (isLoginLocked(normalizedEmail)) {
            return null;
          }

          // Server-side database lookup: the database credential never
          // reaches the browser.
          const user = await queryOne<{
            id: string;
            email: string;
            password_hash: string;
            name: string;
            role: string;
          }>(
            "SELECT id, email, password_hash, name, role FROM users WHERE email = $1",
            [normalizedEmail]
          );

          if (!user) {
            await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
            recordLoginFailure(normalizedEmail);
            return null;
          }

          const isValidPassword = await bcrypt.compare(
            password,
            user.password_hash
          );

          if (!isValidPassword || user.role !== "admin") {
            recordLoginFailure(normalizedEmail);
            return null;
          }

          clearLoginFailures(normalizedEmail);

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          };
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/admin/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },
  // Credentials-only auth with a fixed base URL; trusting the deployment host
  // keeps self-hosted `next start` working behind a reverse proxy (Vercel and
  // Cloudflare auto-trust their host, but plain Node deployments do not).
  trustHost: true,
  secret: authSecret,
});
