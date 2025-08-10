import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import websocket from '@fastify/websocket';
import { loadConfig } from './config/config';
import { testConnection } from './config/database';
import { testRedisConnection } from './config/redis';
import { initializeTracing, getTracer } from './config/tracing';
import { productRoutes } from './routes/productRoutes';
import { healthRoutes } from './routes/healthRoutes';
import { WebSocketService } from './services/WebSocketService';

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

const config = loadConfig();

export async function buildApp() {
  const app = Fastify({
    logger: {
      level: config.LOG_LEVEL
    }
  });

  // Initialize tracing
  const tracer = initializeTracing();
  
  // Instância global do WebSocket service
  const wsService = new WebSocketService();

  // Middlewares de segurança
  await app.register(helmet, {
    contentSecurityPolicy: false
  });

  await app.register(cors, {
    origin: config.CORS_ORIGIN.split(',').map(origin => origin.trim()),
    credentials: true
  });

  // Rate limiting para endpoints da API (mais restritivo)
  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
    skipOnError: true,
    addHeaders: {
      'x-ratelimit-limit': true,
      'x-ratelimit-remaining': true,
      'x-ratelimit-reset': true
    }
  });

  // Tracing middleware
  app.addHook('onRequest', async (request: any, reply: any) => {
    const tracer = getTracer();
    if (tracer) {
      const span = tracer.startSpan(`${request.method} ${request.url}`);
      request.span = span;
      span.setTag('http.method', request.method);
      span.setTag('http.url', request.url);
      span.setTag('service.name', 'database-service');
    }
  });

  app.addHook('onResponse', async (request: any, reply: any) => {
    if (request.span) {
      request.span.setTag('http.status_code', reply.statusCode);
      if (reply.statusCode >= 400) {
        request.span.setTag('error', true);
      }
      request.span.finish();
    }
  });

  // WebSocket support
  await app.register(websocket);

  // Rotas de health check
  await app.register(healthRoutes);

  // Rotas de produtos
  await app.register(productRoutes);

  // WebSocket endpoint with more lenient rate limiting
  app.register(async function (fastify: any) {
    // Apply separate rate limiting for WebSocket connections
    await fastify.register(rateLimit, {
      max: 10, // 10 connection attempts per minute per IP
      timeWindow: '1 minute',
      skipOnError: true,
      errorResponseBuilder: function (request: any, context: any) {
        return {
          statusCode: 429,
          error: 'Too Many Requests',
          message: `Rate limit exceeded, retry in ${Math.round(context.after)} seconds`,
          retryAfter: Math.round(context.after)
        };
      }
    });

    fastify.get('/ws', { websocket: true }, (socket: any, req: any) => {
      const clientId = generateUUID();
      // Fix: Use proper IP detection for Fastify WebSocket context
      const clientIP = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || req.ip || 'unknown';
      console.log(`🔌 Nova tentativa de conexão WebSocket de ${clientIP}: ${clientId}`);
      
      wsService.addClient(clientId, socket);
    });
  });

  // Estatísticas do WebSocket
  app.get('/api/websocket/stats', async (request: any, reply: any) => {
    const stats = wsService.getStats();
    return reply.code(200).send({
      success: true,
      data: stats
    });
  });

  // Hook para testar conexão com o banco na inicialização
  app.addHook('onReady', async () => {
    // Test database connections
    const [dbConnected, redisConnected] = await Promise.allSettled([
      testConnection(),
      testRedisConnection()
    ]);
    
    const dbStatus = dbConnected.status === 'fulfilled' && dbConnected.value;
    const redisStatus = redisConnected.status === 'fulfilled' && redisConnected.value;
    
    if (!dbStatus) {
      throw new Error('Falha ao conectar com o banco de dados PostgreSQL');
    }
    
    app.log.info('✅ Conexão com PostgreSQL estabelecida');
    
    if (!redisStatus) {
      app.log.warn('⚠️ Falha ao conectar com Redis - cache desabilitado');
    } else {
      app.log.info('✅ Conexão com Redis estabelecida');
    }
    
    if (tracer) {
      app.log.info('✅ Distributed tracing habilitado');
    }
  });

  // Hook global de erro
  app.setErrorHandler((error: any, request: any, reply: any) => {
    app.log.error(error);
    
    if (reply.statusCode === 404) {
      return reply.code(404).send({
        success: false,
        error: 'Endpoint não encontrado'
      });
    }

    return reply.code(500).send({
      success: false,
      error: 'Erro interno do servidor'
    });
  });

  return app;
}
