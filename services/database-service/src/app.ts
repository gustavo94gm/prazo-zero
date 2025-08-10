import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import websocket from '@fastify/websocket';
import { loadConfig } from './config/config';
import { testConnection } from './config/database';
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
    const dbConnected = await testConnection();
    if (!dbConnected) {
      throw new Error('Falha ao conectar com o banco de dados');
    }
    app.log.info('✅ Conexão com o banco de dados estabelecida');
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
