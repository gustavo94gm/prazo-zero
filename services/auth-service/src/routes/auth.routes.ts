import { FastifyInstance } from 'fastify';
import { authHandler } from '../controllers/auth.controller.js';

export default async function authRoutes(fastify: FastifyInstance) {
  fastify.log.info('Registering auth routes...');

  const apiPrefix = '/api/v1/auth';

  fastify.get(`${apiPrefix}/test`, async (request, reply) => {
    return { message: 'Auth route is working' };
  });

  fastify.get(apiPrefix, authHandler);
  fastify.post(apiPrefix, authHandler);
  fastify.put(apiPrefix, authHandler);
  fastify.delete(apiPrefix, authHandler);
  fastify.patch(apiPrefix, authHandler);

  fastify.get(`${apiPrefix}/*`, authHandler);
  fastify.post(`${apiPrefix}/*`, authHandler);
  fastify.put(`${apiPrefix}/*`, authHandler);
  fastify.delete(`${apiPrefix}/*`, authHandler);
  fastify.patch(`${apiPrefix}/*`, authHandler);

  fastify.log.info('Auth routes registered successfully');
}
