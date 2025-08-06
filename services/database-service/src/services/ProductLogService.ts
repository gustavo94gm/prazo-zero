import { pool } from '../config/database';
import { ProductLog } from '../types/database';

export class ProductLogService {
  // Buscar todos os logs de produtos
  async getAllProductLogs(limit: number = 100, offset: number = 0): Promise<ProductLog[]> {
    const query = `
      SELECT * FROM loja.produtos_logs
      ORDER BY timestamp DESC
      LIMIT $1 OFFSET $2
    `;
    
    const result = await pool.query(query, [limit, offset]);
    return result.rows;
  }

  // Buscar logs por produto específico
  async getProductLogsByProductId(productId: number, limit: number = 50): Promise<ProductLog[]> {
    const query = `
      SELECT * FROM loja.produtos_logs
      WHERE produto_id = $1
      ORDER BY timestamp DESC
      LIMIT $2
    `;
    
    const result = await pool.query(query, [productId, limit]);
    return result.rows;
  }

  // Criar log de produto (usado pelos triggers)
  async createProductLog(productLog: Omit<ProductLog, 'id' | 'timestamp'>): Promise<ProductLog> {
    const query = `
      INSERT INTO loja.produtos_logs (
        produto_id,
        acao,
        dados_anteriores,
        dados_novos,
        usuario_id,
        timestamp
      ) VALUES ($1, $2, $3, $4, $5, NOW())
      RETURNING *
    `;
    
    const values = [
      productLog.produto_id,
      productLog.acao,
      JSON.stringify(productLog.dados_anteriores),
      JSON.stringify(productLog.dados_novos),
      productLog.usuario_id
    ];
    
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Limpar logs antigos (manutenção)
  async cleanOldLogs(daysToKeep: number = 90): Promise<number> {
    const query = `
      DELETE FROM loja.produtos_logs
      WHERE timestamp < NOW() - INTERVAL '${daysToKeep} days'
    `;
    
    const result = await pool.query(query);
    return result.rowCount ?? 0;
  }
}
