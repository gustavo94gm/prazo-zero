import Redis from 'ioredis';
import { loadConfig } from './config';

const config = loadConfig();

export const redis = new Redis(config.REDIS_URL, {
  enableReadyCheck: true,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
  reconnectOnError: (err) => {
    const targetError = 'READONLY';
    return err.message.includes(targetError);
  },
});

// Connection event handlers
redis.on('connect', () => {
  console.log('🔗 Conectando ao Redis VPS...');
});

redis.on('ready', () => {
  console.log('✅ Redis VPS conectado e pronto');
});

redis.on('error', (err) => {
  console.error('❌ Erro na conexão Redis VPS:', err.message);
});

redis.on('close', () => {
  console.log('📴 Conexão Redis VPS fechada');
});

redis.on('reconnecting', (ms) => {
  console.log(`🔄 Reconectando ao Redis VPS em ${ms}ms...`);
});

export async function testRedisConnection(): Promise<boolean> {
  try {
    await redis.ping();
    const info = await redis.info('server');
    const version = info.match(/redis_version:([^\r\n]+)/)?.[1] || 'unknown';
    console.log('✅ Teste de conexão Redis bem-sucedido:', {
      version,
      status: 'connected'
    });
    return true;
  } catch (error) {
    console.error('❌ Erro ao testar conexão Redis:', error);
    return false;
  }
}

// Cache helper functions
export class CacheService {
  private ttl: number;
  
  constructor() {
    this.ttl = parseInt(config.CACHE_TTL, 10);
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const data = await redis.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('❌ Erro ao recuperar cache:', error);
      return null;
    }
  }

  async set(key: string, value: any, ttl?: number): Promise<boolean> {
    try {
      const serialized = JSON.stringify(value);
      const result = await redis.setex(key, ttl || this.ttl, serialized);
      return result === 'OK';
    } catch (error) {
      console.error('❌ Erro ao definir cache:', error);
      return false;
    }
  }

  async del(key: string): Promise<boolean> {
    try {
      const result = await redis.del(key);
      return result > 0;
    } catch (error) {
      console.error('❌ Erro ao deletar cache:', error);
      return false;
    }
  }

  async exists(key: string): Promise<boolean> {
    try {
      const result = await redis.exists(key);
      return result === 1;
    } catch (error) {
      console.error('❌ Erro ao verificar existência no cache:', error);
      return false;
    }
  }

  async flushAll(): Promise<boolean> {
    try {
      await redis.flushall();
      return true;
    } catch (error) {
      console.error('❌ Erro ao limpar cache:', error);
      return false;
    }
  }
}

export const cacheService = new CacheService();

// Graceful shutdown
export async function closeRedis(): Promise<void> {
  try {
    await redis.quit();
    console.log('✅ Conexão Redis fechada');
  } catch (error) {
    console.error('❌ Erro ao fechar conexão Redis:', error);
  }
}
