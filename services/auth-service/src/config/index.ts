// Log das variáveis de ambiente para debug
console.log("Environment variables check:");
console.log("- DATABASE_URL:", process.env.DATABASE_URL ? "SET" : "UNDEFINED");
console.log("- REDIS_URL:", process.env.REDIS_URL ? "SET" : "UNDEFINED");
console.log(
  "- BETTER_AUTH_SECRET:",
  process.env.BETTER_AUTH_SECRET ? "SET" : "UNDEFINED"
);

export const config = {
  server: {
    port: Number(process.env.PORT) || 3001,
    host: process.env.HOST || "0.0.0.0",
    nodeEnv: process.env.NODE_ENV || "development",
  },
  database: {
    url: process.env.DATABASE_URL!,
  },
  redis: {
    url: process.env.REDIS_URL!,
  },
  auth: {
    secret: process.env.BETTER_AUTH_SECRET!,
    url: process.env.BETTER_AUTH_URL!,
  },
  oauth: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  email: {
    resendApiKey: process.env.RESEND_API_KEY!,
  },
  cors: {
    origins: process.env.CORS_ORIGINS?.split(",") || ["http://localhost:3000"],
  },
};
