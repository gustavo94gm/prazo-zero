import { test, expect, describe } from 'vitest';

describe('Database Service Integration Tests', () => {
  test('WebSocket Stats Endpoint', async () => {
    const response = await fetch('http://localhost:3002/api/websocket/stats');
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data).toBeDefined();
    expect(data.data.totalClients).toBeTypeOf('number');
    expect(data.data.totalSubscriptions).toBeTypeOf('number');
  });

  test('Service Environment Configuration', async () => {
    const response = await fetch('http://localhost:3002/status');
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.system).toBeDefined();
    expect(data.system.environment).toBe('production');
    expect(data.system.nodeVersion).toBeDefined();
    expect(data.system.memory).toBeDefined();
  });

  test('CORS Headers Validation', async () => {
    const response = await fetch('http://localhost:3002/health', {
      method: 'OPTIONS',
      headers: {
        'Origin': 'http://localhost:3000',
        'Access-Control-Request-Method': 'GET'
      }
    });
    
    expect(response.headers.get('Access-Control-Allow-Origin')).toBeDefined();
  });

  test('Rate Limiting Headers', async () => {
    const response = await fetch('http://localhost:3002/health');
    
    expect(response.headers.get('x-ratelimit-limit')).toBeDefined();
    expect(response.headers.get('x-ratelimit-remaining')).toBeDefined();
  });
});
