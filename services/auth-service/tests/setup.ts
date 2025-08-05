import { config } from 'dotenv';
import path from 'path';

// Carregar variáveis de ambiente antes dos testes
config({ path: path.resolve(process.cwd(), '.env') });

// Mock Redis e Database para testes que não precisam de conectividade real
if (process.env.NODE_ENV === 'test') {
  // Você pode adicionar mocks aqui se necessário
}
