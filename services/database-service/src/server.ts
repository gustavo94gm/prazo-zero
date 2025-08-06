import 'dotenv/config';
import { buildApp } from './app';
import { loadConfig } from './config/config';

async function start() {
  try {
    const config = loadConfig();
    const app = await buildApp();

    const port = parseInt(config.PORT, 10);
    const host = '0.0.0.0';

    await app.listen({ port, host });
    
    console.log(`🚀 Database Service rodando em http://${host}:${port}`);
    console.log(`📊 Health check: http://${host}:${port}/health`);
    console.log(`🔗 WebSocket: ws://${host}:${port}/ws`);
    console.log(`📱 API Base: http://${host}:${port}/api`);
    
  } catch (error) {
    console.error('❌ Erro ao iniciar o serviço:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('📴 Recebido SIGTERM, encerrando servidor...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('📴 Recebido SIGINT, encerrando servidor...');
  process.exit(0);
});

start();
