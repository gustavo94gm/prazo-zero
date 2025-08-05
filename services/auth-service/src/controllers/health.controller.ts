import { FastifyRequest, FastifyReply } from "fastify";

export const healthCheck = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  return {
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "auth-service",
    version: "1.0.0",
  };
};

export const readinessCheck = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  // TODO: Implementar verificações de Redis e PostgreSQL
  return {
    status: "ready",
    timestamp: new Date().toISOString(),
    service: "auth-service",
    checks: {
      database: "pending",
      redis: "pending",
    },
  };
};
