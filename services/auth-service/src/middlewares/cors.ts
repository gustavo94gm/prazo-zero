import { FastifyInstance } from 'fastify';
import fastifyCors from '@fastify/cors';
import { config } from '../config/index.js';

export async function configureCors(fastify: FastifyInstance) {
  console.log('Configuring CORS with origins:', config.cors.origins);

  await fastify.register(fastifyCors, {
    origin: (origin, callback) => {
      console.log('CORS origin check:', origin);
      if (!origin) {
        callback(null, true);
        return;
      }

      const allowedOrigins = [
        'http://localhost:3000',
        'http://localhost:3001',
        'http://localhost:3002',
        'http://localhost:4000',
        'http://localhost:4001',
        'http://localhost:5173',
        'http://localhost:8000',
        ...config.cors.origins,
      ];

      console.log('Allowed origins:', allowedOrigins);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.log('Origin not allowed:', origin);
        callback(new Error('Not allowed by CORS'), false);
      }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'Cookie',
      'Set-Cookie',
      'Origin',
      'Accept',
    ],
    credentials: true,
    maxAge: 86400,
    preflightContinue: false,
    optionsSuccessStatus: 200,
  });

  fastify.addHook('onSend', async (request, reply, payload) => {
    const origin = request.headers.origin;
    if (origin) {
      const allowedOrigins = [
        'http://localhost:3000',
        'http://localhost:3001',
        'http://localhost:3002',
        'http://localhost:4000',
        'http://localhost:4001',
        'http://localhost:5173',
        'http://localhost:8000',
        ...config.cors.origins,
      ];

      if (allowedOrigins.includes(origin)) {
        reply.header('Access-Control-Allow-Origin', origin);
        reply.header('Access-Control-Allow-Credentials', 'true');
        reply.header(
          'Access-Control-Allow-Methods',
          'GET, POST, PUT, DELETE, OPTIONS, PATCH'
        );
        reply.header(
          'Access-Control-Allow-Headers',
          'Content-Type, Authorization, X-Requested-With, Cookie, Set-Cookie, Origin, Accept'
        );
      }
    }
    return payload;
  });
}
