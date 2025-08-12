import Fastify from "fastify";
import { configureCors } from "./middlewares/cors.js";
import { configureSecurity } from "./middlewares/security.js";
import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/auth.routes.js";
import jwtAuthRoutes from "./routes/jwt-auth.routes.js";

const buildApp = () => {
  const fastify = Fastify({
    logger: {
      level: process.env.NODE_ENV === "production" ? "info" : "debug",
    },
  });

  // Configurar parser de conteúdo
  fastify.addContentTypeParser(
    "application/json",
    { parseAs: "string" },
    function (req, body, done) {
      try {
        const json = JSON.parse(body as string);
        done(null, json);
      } catch (err) {
        done(err as Error);
      }
    }
  );

  // Configurar middlewares de segurança e CORS
  fastify.register(configureCors);
  fastify.register(configureSecurity);

  // Registrar rotas
  fastify.register(healthRoutes);
  fastify.register(authRoutes);
  fastify.register(jwtAuthRoutes);

  return fastify;
};

export default buildApp;
