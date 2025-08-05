// Carregar variáveis de ambiente do arquivo .env
import "dotenv/config";

import buildApp from "./app.js";
import { config } from "./config/index.js";
import { closeDatabaseConnection } from "./config/database.js";
import { closeRedisConnection } from "./config/redis.js";

const start = async () => {
  const app = buildApp();

  try {
    await app.listen({
      port: config.server.port,
      host: config.server.host,
    });
    app.log.info(
      `🚀 Auth service running on http://${config.server.host}:${config.server.port}`
    );
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("Shutting down gracefully...");
  await closeDatabaseConnection();
  await closeRedisConnection();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("Shutting down gracefully...");
  await closeDatabaseConnection();
  await closeRedisConnection();
  process.exit(0);
});

start();
