import { readFileSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const sql = readFileSync(join(process.cwd(), "src/db/schema.sql"), "utf8");

pool
  .query(sql)
  .then(() => console.log("Migration done"))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
