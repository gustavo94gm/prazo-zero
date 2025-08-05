import Fastify from "fastify";
import healthRoutes from "./routes/health.routes.js";

const buildApp = () => {
  const fastify = Fastify({
    logger: {
      level: process.env.NODE_ENV === "production" ? "info" : "debug",
    },
  });

  // Registrar rotas de health check
  fastify.register(healthRoutes);

  return fastify;
};

export default buildApp;
