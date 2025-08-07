import { FastifyInstance } from "fastify";
import fastifyCors from "@fastify/cors";
import { config } from "../config/index.js";

export async function configureCors(fastify: FastifyInstance) {
  console.log("Configuring CORS with origins:", config.cors.origins);
  
  await fastify.register(fastifyCors, {
    origin: (origin, callback) => {
      console.log("CORS origin check:", origin);
      // Permitir requisições sem origin (ex: Postman, curl)
      if (!origin) {
        callback(null, true);
        return;
      }
      
      const allowedOrigins = [
        "http://localhost:3000",
        "http://localhost:3001", 
        "http://localhost:3002",
        ...config.cors.origins
      ];
      
      console.log("Allowed origins:", allowedOrigins);
      
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.log("Origin not allowed:", origin);
        callback(new Error("Not allowed by CORS"), false);
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "Cookie",
      "Set-Cookie",
      "Origin",
      "Accept",
    ],
    credentials: true,
    maxAge: 86400, // 24 horas
    preflightContinue: false,
    optionsSuccessStatus: 200, // Some legacy browsers choke on 204
  });
}
