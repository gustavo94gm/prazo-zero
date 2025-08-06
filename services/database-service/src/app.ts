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
      level: config.LOG_LEVEL,
      prettyPrint: config.NODE_ENV === 'development'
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

  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute'
  });

  // WebSocket support
  await app.register(websocket);

  // Rotas de health check
  await app.register(healthRoutes);

  // Rotas de produtos
  await app.register(productRoutes);

  // WebSocket endpoint
  app.register(async function (fastify: any) {
    fastify.get('/ws', { websocket: true }, (connection: any, req: any) => {
      const clientId = generateUUID();
      wsService.addClient(clientId, connection.socket);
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
