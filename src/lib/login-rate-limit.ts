/**
 * Simple in-memory login throttle.
 *
 * This is intentionally dependency-free and protects against basic
 * credential-stuffing / brute-force attempts. For multi-instance deployments
 * swap this for a shared store (e.g. Upstash Redis).
 */

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ENTRIES = 1000;

type AttemptEntry = {
  count: number;
  resetAt: number;
};

const attempts = new Map<string, AttemptEntry>();

function prune(now: number) {
  for (const [key, entry] of attempts) {
    if (entry.resetAt <= now) {
      attempts.delete(key);
    }
  }

  if (attempts.size >= MAX_ENTRIES) {
    // Keep memory bounded under abusive traffic.
    attempts.clear();
  }
}

export function isLoginLocked(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry) return false;

  if (entry.resetAt <= now) {
    attempts.delete(key);
    return false;
  }

  return entry.count >= MAX_FAILED_ATTEMPTS;
}

export function recordLoginFailure(key: string): void {
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry || entry.resetAt <= now) {
    if (attempts.size >= MAX_ENTRIES) prune(now);
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }

  entry.count += 1;
}

export function clearLoginFailures(key: string): void {
  attempts.delete(key);
}
