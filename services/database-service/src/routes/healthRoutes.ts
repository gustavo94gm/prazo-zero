import { FastifyInstance } from 'fastify';

export async function healthRoutes(fastify: FastifyInstance) {
  // GET /health - Health check
  fastify.get('/health', async (request, reply) => {
    try {
      // Basic health check without dependencies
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
      const { testRedisConnection } = await import('../config/redis');
      
      const [dbHealthy, redisHealthy] = await Promise.allSettled([
        testConnection(),
        testRedisConnection()
      ]);

      const dbStatus = dbHealthy.status === 'fulfilled' && dbHealthy.value;
      const redisStatus = redisHealthy.status === 'fulfilled' && redisHealthy.value;
      
      const overallStatus = dbStatus && redisStatus ? 'healthy' : 
                           dbStatus || redisStatus ? 'degraded' : 'unhealthy';

      const statusCode = overallStatus === 'healthy' ? 200 : 
                        overallStatus === 'degraded' ? 206 : 503;

      return reply.code(statusCode).send({
        status: overallStatus,
        service: 'database-service',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        components: {
          database: {
            status: dbStatus ? 'connected' : 'disconnected',
            type: 'postgresql'
          },
          cache: {
            status: redisStatus ? 'connected' : 'disconnected',
            type: 'redis'
          }
        },
        system: {
          memory: process.memoryUsage(),
          environment: process.env.NODE_ENV,
          nodeVersion: process.version
        }
      });
    } catch (error) {
      return reply.code(500).send({
        status: 'unhealthy',
        service: 'database-service',
        error: 'Erro ao verificar status',
        timestamp: new Date().toISOString()
      });
    }
  });

  // GET /ready - Readiness probe (for Kubernetes)
  fastify.get('/ready', async (request, reply) => {
    try {
      const { testConnection } = await import('../config/database');
      const dbHealthy = await testConnection();

      if (dbHealthy) {
        return reply.code(200).send({
          status: 'ready',
          service: 'database-service',
          timestamp: new Date().toISOString()
        });
      } else {
        return reply.code(503).send({
          status: 'not ready',
          service: 'database-service',
          error: 'Database not available',
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      return reply.code(503).send({
        status: 'not ready',
        service: 'database-service',
        error: 'Readiness check failed',
        timestamp: new Date().toISOString()
      });
    }
  });
}
