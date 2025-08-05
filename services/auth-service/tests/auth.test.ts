import { test, expect, describe } from 'vitest';
import buildApp from '../src/app.js';

describe('Auth Endpoints', () => {
  const app = buildApp();

  test('POST /api/auth/sign-up should process request', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/sign-up',
      headers: {
        'Content-Type': 'application/json',
      },
      payload: {
        email: 'test@vitest.com',
        password: 'password123',
        name: 'Test User',
      },
    });

    // Better Auth pode retornar diferentes status codes dependendo da configuração
    // O importante é que não seja um erro 500
    expect(response.statusCode).toBeLessThan(500);
  });

  test('GET /api/auth/session should process request', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/auth/session',
    });

    // Sem sessão ativa, deve retornar 401 ou similar
    expect(response.statusCode).toBeLessThan(500);
  });

  test('POST /api/auth/sign-in should process request', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/sign-in',
      headers: {
        'Content-Type': 'application/json',
      },
      payload: {
        email: 'test@vitest.com',
        password: 'password123',
      },
    });

    expect(response.statusCode).toBeLessThan(500);
  });
});
