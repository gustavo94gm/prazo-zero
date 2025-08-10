import { test, expect } from 'vitest';

test('Database Service Health Tests', async () => {
  const healthResponse = await fetch('http://localhost:3002/health');
  const healthData = await healthResponse.json();
  
  expect(healthResponse.status).toBe(200);
  expect(healthData.status).toBe('healthy');
  expect(healthData.service).toBe('database-service');
  expect(healthData.timestamp).toBeDefined();
  expect(healthData.uptime).toBeTypeOf('number');
});

test('Database Service Status Tests', async () => {
  const statusResponse = await fetch('http://localhost:3002/status');
  const statusData = await statusResponse.json();
  
  expect(statusResponse.status).toBe(200);
  expect(statusData.status).toBe('healthy');
  expect(statusData.service).toBe('database-service');
  expect(statusData.components).toBeDefined();
  expect(statusData.components.database).toBeDefined();
  expect(statusData.components.cache).toBeDefined();
  expect(statusData.components.database.status).toBe('connected');
  expect(statusData.components.cache.status).toBe('connected');
});

test('Database Service Readiness Tests', async () => {
  const readyResponse = await fetch('http://localhost:3002/ready');
  const readyData = await readyResponse.json();
  
  expect(readyResponse.status).toBe(200);
  expect(readyData.status).toBe('ready');
  expect(readyData.service).toBe('database-service');
  expect(readyData.timestamp).toBeDefined();
});
