import { FastifyRequest, FastifyReply } from "fastify";
import { checkDatabaseConnection } from "../config/database.js";
import { checkRedisConnection } from "../config/redis.js";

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
  const dbStatus = await checkDatabaseConnection();
  const redisStatus = await checkRedisConnection();

  const isReady = dbStatus && redisStatus;

  return {
    status: isReady ? "ready" : "not_ready",
    timestamp: new Date().toISOString(),
    service: "auth-service",
    checks: {
      database: dbStatus ? "healthy" : "unhealthy",
      redis: redisStatus ? "healthy" : "unhealthy",
    },
  };
};
