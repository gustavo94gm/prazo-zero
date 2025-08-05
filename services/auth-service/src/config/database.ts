import { Pool } from "pg";
import { config } from "./index.js";

let pool: Pool | null = null;

export const getDatabase = () => {
  if (!pool) {
    pool = new Pool({
      connectionString: config.database.url,
      max: 10, // máximo 10 conexões no pool
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });
  }
  return pool;
};

export const checkDatabaseConnection = async (): Promise<boolean> => {
  try {
    const db = getDatabase();
    const client = await db.connect();
    await client.query("SELECT 1");
    client.release();
    return true;
  } catch (error) {
    console.error("Database connection error:", error);
    return false;
  }
};

export const closeDatabaseConnection = async () => {
  if (pool) {
    await pool.end();
    pool = null;
  }
};
