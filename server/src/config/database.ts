
import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing from .env");
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL error:", error.message);
});

export async function testDatabaseConnection() {
  const result = await pool.query(`
    SELECT
      current_database() AS database,
      NOW() AS connected_at,
      (
        SELECT extversion
        FROM pg_extension
        WHERE extname = 'vector'
      ) AS vector_version
  `);

  return result.rows[0];
}

