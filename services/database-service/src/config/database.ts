import { Pool } from 'pg';
import { loadConfig } from './config';

const config = loadConfig();

export const pool = new Pool({
  connectionString: config.DATABASE_URL,
  min: parseInt(config.DB_POOL_MIN, 10),
  max: parseInt(config.DB_POOL_MAX, 10),
  idleTimeoutMillis: parseInt(config.DB_POOL_IDLE_TIMEOUT, 10),
  connectionTimeoutMillis: parseInt(config.DB_POOL_ACQUIRE_TIMEOUT, 10),
  allowExitOnIdle: true,
});

// Connection event handlers
pool.on('connect', (client) => {
  console.log('✅ Nova conexão PostgreSQL estabelecida');
});

pool.on('acquire', (client) => {
  console.log('🔗 Cliente PostgreSQL adquirido do pool');
});

pool.on('error', (err, client) => {
  console.error('❌ Erro na conexão PostgreSQL:', err);
});

pool.on('remove', (client) => {
  console.log('🗑️ Cliente PostgreSQL removido do pool');
});

export async function testConnection(): Promise<boolean> {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW() as current_time, version() as pg_version');
    client.release();
    console.log('✅ Teste de conexão PostgreSQL bem-sucedido:', {
      time: result.rows[0].current_time,
      version: result.rows[0].pg_version.split(' ')[0]
    });
    return true;
  } catch (error) {
    console.error('❌ Erro ao testar conexão PostgreSQL:', error);
    return false;
  }
}

// Graceful shutdown
export async function closePool(): Promise<void> {
  try {
    await pool.end();
    console.log('✅ Pool de conexões PostgreSQL fechado');
  } catch (error) {
    console.error('❌ Erro ao fechar pool PostgreSQL:', error);
  }
}
