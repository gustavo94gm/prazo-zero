import { FastifyInstance } from "fastify";
import {
  healthCheck,
  readinessCheck,
} from "../controllers/health.controller.js";

export default async function healthRoutes(fastify: FastifyInstance) {
  fastify.get("/health", healthCheck);
  fastify.get("/health/ready", readinessCheck);
}
