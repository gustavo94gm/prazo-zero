import { FastifyRequest, FastifyReply } from 'fastify';
import { ProductService } from '../services/ProductService';
import { 
  CreateProductSchema, 
  UpdateProductSchema, 
  CreateProductInput, 
  UpdateProductInput 
} from '../types/database';

const productService = new ProductService();

export class ProductController {
  // GET /products - Buscar todos os produtos
  async getAllProducts(request: FastifyRequest, reply: FastifyReply) {
    try {
      const products = await productService.getAllProducts();
      return reply.code(200).send({
        success: true,
        data: products,
        count: products.length
      });
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
      return reply.code(500).send({
        success: false,
        error: 'Erro interno do servidor'
      });
    }
  }

  // GET /products/:id - Buscar produto por ID
  async getProductById(
    request: FastifyRequest<{ Params: { id: string } }>, 
    reply: FastifyReply
  ) {
    try {
      const id = parseInt(request.params.id, 10);
      
      if (isNaN(id)) {
        return reply.code(400).send({
          success: false,
          error: 'ID do produto deve ser um número válido'
        });
      }

      const product = await productService.getProductById(id);
      
      if (!product) {
        return reply.code(404).send({
          success: false,
          error: 'Produto não encontrado'
        });
      }

      return reply.code(200).send({
        success: true,
        data: product
      });
    } catch (error) {
      console.error('Erro ao buscar produto por ID:', error);
      return reply.code(500).send({
        success: false,
        error: 'Erro interno do servidor'
      });
    }
  }

  // GET /products/ean/:ean - Buscar produtos por EAN
  async getProductsByEan(
    request: FastifyRequest<{ Params: { ean: string } }>, 
    reply: FastifyReply
  ) {
    try {
      const { ean } = request.params;
      const products = await productService.getProductsByEan(ean);

      return reply.code(200).send({
        success: true,
        data: products,
        count: products.length
      });
    } catch (error) {
      console.error('Erro ao buscar produtos por EAN:', error);
      return reply.code(500).send({
        success: false,
        error: 'Erro interno do servidor'
      });
    }
  }

  // GET /products/near-expiration - Produtos próximos ao vencimento
  async getProductsNearExpiration(
    request: FastifyRequest<{ Querystring: { days?: string } }>, 
    reply: FastifyReply
  ) {
    try {
      const days = request.query.days ? parseInt(request.query.days, 10) : 14;
      
      if (isNaN(days) || days < 0) {
        return reply.code(400).send({
          success: false,
          error: 'Parâmetro days deve ser um número válido maior ou igual a 0'
        });
      }

      const products = await productService.getProductsNearExpiration(days);

      return reply.code(200).send({
        success: true,
        data: products,
        count: products.length,
        params: { days }
      });
    } catch (error) {
      console.error('Erro ao buscar produtos próximos ao vencimento:', error);
      return reply.code(500).send({
        success: false,
        error: 'Erro interno do servidor'
      });
    }
  }

  // GET /products/expired - Produtos vencidos
  async getExpiredProducts(request: FastifyRequest, reply: FastifyReply) {
    try {
      const products = await productService.getExpiredProducts();

      return reply.code(200).send({
        success: true,
        data: products,
        count: products.length
      });
    } catch (error) {
      console.error('Erro ao buscar produtos vencidos:', error);
      return reply.code(500).send({
        success: false,
        error: 'Erro interno do servidor'
      });
    }
  }

  // POST /products - Criar novo produto
  async createProduct(
    request: FastifyRequest<{ Body: CreateProductInput }>, 
    reply: FastifyReply
  ) {
    try {
      // Validar dados de entrada
      const validationResult = CreateProductSchema.safeParse(request.body);
      
      if (!validationResult.success) {
        return reply.code(400).send({
          success: false,
          error: 'Dados inválidos',
          details: validationResult.error.errors
        });
      }

      const product = await productService.createProduct(validationResult.data);

      return reply.code(201).send({
        success: true,
        data: product,
        message: 'Produto criado com sucesso'
      });
    } catch (error) {
      console.error('Erro ao criar produto:', error);
      return reply.code(500).send({
        success: false,
        error: 'Erro interno do servidor'
      });
    }
  }

  // PUT /products/:id - Atualizar produto
  async updateProduct(
    request: FastifyRequest<{ 
      Params: { id: string };
      Body: UpdateProductInput;
    }>, 
    reply: FastifyReply
  ) {
    try {
      const id = parseInt(request.params.id, 10);
      
      if (isNaN(id)) {
        return reply.code(400).send({
          success: false,
          error: 'ID do produto deve ser um número válido'
        });
      }

      // Validar dados de entrada
      const validationResult = UpdateProductSchema.safeParse(request.body);
      
      if (!validationResult.success) {
        return reply.code(400).send({
          success: false,
          error: 'Dados inválidos',
          details: validationResult.error.errors
        });
      }

      const product = await productService.updateProduct(id, validationResult.data);

      if (!product) {
        return reply.code(404).send({
          success: false,
          error: 'Produto não encontrado'
        });
      }

      return reply.code(200).send({
        success: true,
        data: product,
        message: 'Produto atualizado com sucesso'
      });
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
      return reply.code(500).send({
        success: false,
        error: 'Erro interno do servidor'
      });
    }
  }

  // DELETE /products/:id - Deletar produto
  async deleteProduct(
    request: FastifyRequest<{ Params: { id: string } }>, 
    reply: FastifyReply
  ) {
    try {
      const id = parseInt(request.params.id, 10);
      
      if (isNaN(id)) {
        return reply.code(400).send({
          success: false,
          error: 'ID do produto deve ser um número válido'
        });
      }

      const deleted = await productService.deleteProduct(id);

      if (!deleted) {
        return reply.code(404).send({
          success: false,
          error: 'Produto não encontrado'
        });
      }

      return reply.code(200).send({
        success: true,
        message: 'Produto deletado com sucesso'
      });
    } catch (error) {
      console.error('Erro ao deletar produto:', error);
      return reply.code(500).send({
        success: false,
        error: 'Erro interno do servidor'
      });
    }
  }
}
