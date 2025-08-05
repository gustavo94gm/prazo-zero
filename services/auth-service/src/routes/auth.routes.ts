import { FastifyInstance } from "fastify";
import { authHandler } from "../controllers/auth.controller.js";

export default async function authRoutes(fastify: FastifyInstance) {
  // Log de debug para confirmar que as rotas estão sendo registradas
  fastify.log.info("Registering auth routes...");

  // Registrar todas as rotas de autenticação do Better Auth usando route()
  fastify.route({
    method: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    url: "/api/auth/*",
    handler: authHandler,
  });

  // Rota adicional para capturar /api/auth sem o wildcard
  fastify.route({
    method: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    url: "/api/auth",
    handler: authHandler,
  });

  fastify.log.info("Auth routes registered successfully");
}
