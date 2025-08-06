import { FastifyInstance } from 'fastify';

export async function healthRoutes(fastify: FastifyInstance) {
  // GET /health - Health check
  fastify.get('/health', async (request, reply) => {
    try {
      // Aqui podemos adicionar verificações mais específicas se necessário
      return reply.code(200).send({
        status: 'healthy',
        service: 'database-service',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
      });
    } catch (error) {
      return reply.code(500).send({
        status: 'unhealthy',
        service: 'database-service',
        error: 'Erro interno do serviço'
      });
    }
  });

  // GET /status - Status detalhado
  fastify.get('/status', async (request, reply) => {
    try {
      const { testConnection } = await import('../config/database');
      const dbHealthy = await testConnection();

      return reply.code(200).send({
        status: dbHealthy ? 'healthy' : 'degraded',
        service: 'database-service',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        database: {
          status: dbHealthy ? 'connected' : 'disconnected'
        },
        memory: process.memoryUsage(),
        environment: process.env.NODE_ENV
      });
    } catch (error) {
      return reply.code(500).send({
        status: 'unhealthy',
        service: 'database-service',
        error: 'Erro ao verificar status'
      });
    }
  });
}
