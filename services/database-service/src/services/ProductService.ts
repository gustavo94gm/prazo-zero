import { pool } from '../config/database';
import { 
  Product, 
  ProductWithInfo, 
  CreateProductInput, 
  UpdateProductInput 
} from '../types/database';

export class ProductService {
  // Buscar todos os produtos com informações
  async getAllProducts(): Promise<ProductWithInfo[]> {
    const query = `
      SELECT 
        p.*,
        pi.ean,
        pi.nome_do_produto,
        pi.peso as peso_do_produto
      FROM app.produtos p
      LEFT JOIN app.produtos_info pi ON p.produto_ean = pi.ean
      ORDER BY p.id DESC
    `;
    
    const result = await pool.query(query);
    return result.rows;
  }

  // Buscar produto por ID
  async getProductById(id: number): Promise<ProductWithInfo | null> {
    const query = `
      SELECT 
        p.*,
        pi.ean,
        pi.nome_do_produto,
        pi.peso as peso_do_produto
      FROM app.produtos p
      LEFT JOIN app.produtos_info pi ON p.produto_ean = pi.ean
      WHERE p.id = $1
    `;
    
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  // Buscar produtos por EAN
  async getProductsByEan(ean: string): Promise<ProductWithInfo[]> {
    const query = `
      SELECT 
        p.*,
        pi.ean,
        pi.nome_do_produto,
        pi.peso as peso_do_produto
      FROM app.produtos p
      LEFT JOIN app.produtos_info pi ON p.produto_ean = pi.ean
      WHERE p.produto_ean = $1
      ORDER BY p.id DESC
    `;
    
    const result = await pool.query(query, [ean]);
    return result.rows;
  }

  // Criar novo produto
  async createProduct(input: CreateProductInput): Promise<Product> {
    const query = `
      INSERT INTO app.produtos (
        data_de_validade,
        lote,
        quantidade_em_estoque,
        mercado_id,
        produto_ean,
        data_de_cadastro
      ) VALUES ($1, $2, $3, $4, $5, NOW())
      RETURNING *
    `;
    
    const values = [
      input.data_de_validade,
      input.lote,
      input.quantidade_em_estoque,
      input.mercado_id,
      input.produto_ean
    ];
    
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Atualizar produto
  async updateProduct(id: number, input: UpdateProductInput): Promise<Product | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    // Construir query dinamicamente baseado nos campos fornecidos
    Object.entries(input).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    });

    if (fields.length === 0) {
      throw new Error('Nenhum campo para atualizar');
    }

    const query = `
      UPDATE app.produtos
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;
    
    values.push(id);
    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  // Deletar produto
  async deleteProduct(id: number): Promise<boolean> {
    const query = 'DELETE FROM app.produtos WHERE id = $1';
    const result = await pool.query(query, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  // Buscar produtos próximos ao vencimento
  async getProductsNearExpiration(days: number = 14): Promise<ProductWithInfo[]> {
    const query = `
      SELECT 
        p.*,
        pi.ean,
        pi.nome_do_produto,
        pi.peso as peso_do_produto,
        (p.data_de_validade::date - CURRENT_DATE) as days_until_expiration
      FROM app.produtos p
      LEFT JOIN app.produtos_info pi ON p.produto_ean = pi.ean
      WHERE p.data_de_validade::date <= CURRENT_DATE + INTERVAL '${days} days'
        AND p.data_de_validade::date >= CURRENT_DATE
      ORDER BY p.data_de_validade ASC
    `;
    
    const result = await pool.query(query);
    return result.rows;
  }

  // Buscar produtos vencidos
  async getExpiredProducts(): Promise<ProductWithInfo[]> {
    const query = `
      SELECT 
        p.*,
        pi.ean,
        pi.nome_do_produto,
        pi.peso as peso_do_produto,
        (p.data_de_validade::date - CURRENT_DATE) as days_until_expiration
      FROM app.produtos p
      LEFT JOIN app.produtos_info pi ON p.produto_ean = pi.ean
      WHERE p.data_de_validade::date < CURRENT_DATE
      ORDER BY p.data_de_validade DESC
    `;
    
    const result = await pool.query(query);
    return result.rows;
  }
}
