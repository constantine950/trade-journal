import pg from "pg";

const g = globalThis as unknown as { __pool?: pg.Pool };

function createPool() {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  });
  pool.on("error", (err) =>
    console.error("Idle database connection error:", err.message),
  );
  return pool;
}

export const pool = g.__pool ?? createPool();

if (process.env.NODE_ENV !== "production") g.__pool = pool;
