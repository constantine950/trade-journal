import pg from "pg";

// Next.js reloads modules while you edit, which would open a new pool each time.
// Keeping the pool on globalThis stops connections piling up in development.
const g = globalThis as unknown as { __pool?: pg.Pool };

export const pool =
  g.__pool ??
  new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });

if (process.env.NODE_ENV !== "production") g.__pool = pool;
