import buildApp from "./app.js";

const start = async () => {
  const app = buildApp();

  try {
    const port = Number(process.env.PORT) || 3001;
    const host = process.env.HOST || "0.0.0.0";

    await app.listen({ port, host });
    app.log.info(`🚀 Auth service running on http://${host}:${port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
