import { FastifyInstance } from "fastify";
import { authHandler } from "../controllers/auth.controller.js";

export default async function authRoutes(fastify: FastifyInstance) {
  // Log de debug para confirmar que as rotas estão sendo registradas
  fastify.log.info("Registering auth routes...");

  // Rota de teste para verificar se as rotas estão funcionando
  fastify.get("/api/auth/test", async (request, reply) => {
    return { message: "Auth route is working" };
  });

  // Registrar handler para todas as rotas de auth do Better Auth
  // Using specific methods instead of .all() to avoid OPTIONS conflict with CORS
  fastify.get("/api/auth", authHandler);
  fastify.post("/api/auth", authHandler);
  fastify.put("/api/auth", authHandler);
  fastify.delete("/api/auth", authHandler);
  fastify.patch("/api/auth", authHandler);
  
  fastify.get("/api/auth/*", authHandler);
  fastify.post("/api/auth/*", authHandler);
  fastify.put("/api/auth/*", authHandler);
  fastify.delete("/api/auth/*", authHandler);
  fastify.patch("/api/auth/*", authHandler);

  fastify.log.info("Auth routes registered successfully");
}
