import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { config } from "./index.js";

// Configuração do pool PostgreSQL para o Better Auth
const pool = new Pool({
  connectionString: config.database.url,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export const auth = betterAuth({
  database: pool,
  baseURL: "http://localhost:3001",
  secret: config.auth.secret,
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  trustedOrigins: [
    "http://localhost:3001",
    "http://localhost:3000",
    ...config.cors.origins,
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 dias
    updateAge: 60 * 60 * 24, // 1 dia
  },
  socialProviders: {
    google: {
      clientId: config.oauth.google.clientId || "",
      clientSecret: config.oauth.google.clientSecret || "",
    },
  },
});
