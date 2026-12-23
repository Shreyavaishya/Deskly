
import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing");
}

export const pool = new Pool({
  connectionString: databaseUrl,
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

export function getEmployeeCode(): string {
  const code = process.env.DESKLY_EMPLOYEE_CODE;

  if (!code || !/^EMP\d{3}$/.test(code)) {
    throw new Error("Invalid employee identity");
  }

  return code;
}
