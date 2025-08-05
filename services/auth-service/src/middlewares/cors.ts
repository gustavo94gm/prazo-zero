import { FastifyInstance } from "fastify";
import fastifyCors from "@fastify/cors";
import { config } from "../config/index.js";

export async function configureCors(fastify: FastifyInstance) {
  await fastify.register(fastifyCors, {
    origin: config.cors.origins,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "Cookie",
      "Set-Cookie",
    ],
    credentials: true,
    maxAge: 86400, // 24 horas
  });
}
