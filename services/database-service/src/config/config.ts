import { z } from 'zod';

const configSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3002'),
  HOST: z.string().default('0.0.0.0'),
  
  // Database Configuration
  DATABASE_URL: z.string(),
  DB_POOL_MIN: z.string().default('2'),
  DB_POOL_MAX: z.string().default('10'),
  DB_POOL_IDLE_TIMEOUT: z.string().default('30000'),
  DB_POOL_ACQUIRE_TIMEOUT: z.string().default('60000'),
  
  // Redis Configuration
  REDIS_URL: z.string(),
  CACHE_TTL: z.string().default('300'),
  CACHE_MAX_SIZE: z.string().default('1000'),
  
  // Tracing Configuration
  JAEGER_ENDPOINT: z.string().optional(),
  SERVICE_NAME: z.string().default('database-service'),
  
  // Security
  API_KEY: z.string(),
  
  // CORS and Logging
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
});

export type Config = z.infer<typeof configSchema>;

export function loadConfig(): Config {
  const config = {
    NODE_ENV: process.env.NODE_ENV,
    PORT: process.env.PORT,
    HOST: process.env.HOST,
    DATABASE_URL: process.env.DATABASE_URL,
    DB_POOL_MIN: process.env.DB_POOL_MIN,
    DB_POOL_MAX: process.env.DB_POOL_MAX,
    DB_POOL_IDLE_TIMEOUT: process.env.DB_POOL_IDLE_TIMEOUT,
    DB_POOL_ACQUIRE_TIMEOUT: process.env.DB_POOL_ACQUIRE_TIMEOUT,
    REDIS_URL: process.env.REDIS_URL,
    CACHE_TTL: process.env.CACHE_TTL,
    CACHE_MAX_SIZE: process.env.CACHE_MAX_SIZE,
    JAEGER_ENDPOINT: process.env.JAEGER_ENDPOINT,
    SERVICE_NAME: process.env.SERVICE_NAME,
    API_KEY: process.env.API_KEY,
    CORS_ORIGIN: process.env.CORS_ORIGIN,
    LOG_LEVEL: process.env.LOG_LEVEL,
  };

  return configSchema.parse(config);
}
