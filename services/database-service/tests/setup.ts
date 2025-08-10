import { beforeAll, afterAll } from 'vitest';

const NOME_SERVICO = 'Serviço de Banco de Dados';
const URL_HEALTH_CHECK = 'http://localhost:3002/health';
const TENTATIVAS_MAXIMAS = 30;
const INTERVALO_MS = 1000;

beforeAll(async () => {
  console.log(`[SETUP] Configurando ambiente de teste para: ${NOME_SERVICO}`);

  for (let i = 1; i <= TENTATIVAS_MAXIMAS; i++) {
    try {
      const response = await fetch(URL_HEALTH_CHECK);
      if (response.ok) {
        process.stdout.write('\r' + ' '.repeat(50) + '\r');
        console.log(`[OK] ${NOME_SERVICO} está pronto para os testes.`);
        return;
      }
    } catch (error) {
    }

    process.stdout.write(`[AGUARDANDO] Esperando por ${NOME_SERVICO}... (tentativa ${i}/${TENTATIVAS_MAXIMAS})\r`);
    await new Promise(resolve => setTimeout(resolve, INTERVALO_MS));
  }
  
  console.error(`\n[ERRO] Tempo de espera esgotado para o ${NOME_SERVICO}.`);
  throw new Error(`${NOME_SERVICO} não ficou disponível para os testes após ${TENTATIVAS_MAXIMAS} segundos.`);
});

afterAll(async () => {
  console.log(`[CLEANUP] Finalizando e limpando o ambiente de teste para: ${NOME_SERVICO}`);
});