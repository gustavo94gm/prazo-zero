import { FastifyInstance } from "fastify";
import { authHandler } from "../controllers/auth.controller.js";

export default async function authRoutes(fastify: FastifyInstance) {
  // Log de debug para confirmar que as rotas estão sendo registradas
  fastify.log.info("Registering auth routes...");

  // API v1 prefix for consistency with JWT routes
  const apiPrefix = "/api/v1/auth";

  // Rota de teste para verificar se as rotas estão funcionando
  fastify.get(`${apiPrefix}/test`, async (request, reply) => {
    return { message: "Auth route is working" };
  });

  // Registrar handler para todas as rotas de auth do Better Auth
  // Using specific methods instead of .all() to avoid OPTIONS conflict with CORS
  fastify.get(apiPrefix, authHandler);
  fastify.post(apiPrefix, authHandler);
  fastify.put(apiPrefix, authHandler);
  fastify.delete(apiPrefix, authHandler);
  fastify.patch(apiPrefix, authHandler);
  
  fastify.get(`${apiPrefix}/*`, authHandler);
  fastify.post(`${apiPrefix}/*`, authHandler);
  fastify.put(`${apiPrefix}/*`, authHandler);
  fastify.delete(`${apiPrefix}/*`, authHandler);
  fastify.patch(`${apiPrefix}/*`, authHandler);

  fastify.log.info("Auth routes registered successfully");
}
