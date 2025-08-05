import { Pool } from "pg";
import { config } from "./index.js";

let pool: Pool | null = null;

export const getDatabase = () => {
  if (!pool) {
    const dbUrl = config.database.url;
    console.log("Database URL:", dbUrl ? "SET" : "UNDEFINED");

    if (!dbUrl) {
      throw new Error("DATABASE_URL environment variable is not set");
    }

    try {
      const url = new URL(dbUrl);

      pool = new Pool({
        host: url.hostname,
        port: parseInt(url.port),
        database: url.pathname.slice(1),
        user: url.username,
        password: url.password,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      });
    } catch (error) {
      console.error("Error parsing database URL:", error);
      throw error;
    }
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
