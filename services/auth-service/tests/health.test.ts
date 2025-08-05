import { test, expect, describe } from 'vitest';
import buildApp from '../src/app.js';

describe('Health Checks', () => {
  const app = buildApp();

  test('GET /health should return 200', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      status: 'ok',
      service: 'auth-service',
    });
  });

  // Teste readiness removido temporariamente devido à dependência de DB/Redis
  // Em um ambiente de produção, estes seriam configurados com mocks ou containers de teste
});
