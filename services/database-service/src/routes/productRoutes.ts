import { FastifyInstance } from 'fastify';
import { ProductController } from '../controllers/ProductController';

export async function productRoutes(fastify: FastifyInstance) {
  const productController = new ProductController();

  // Prefixo para todas as rotas de produtos
  await fastify.register(async function (fastify) {
    // GET /api/products - Buscar todos os produtos
    fastify.get('/', productController.getAllProducts.bind(productController));

    // GET /api/products/:id - Buscar produto por ID
    fastify.get('/:id', productController.getProductById.bind(productController));

    // GET /api/products/ean/:ean - Buscar produtos por EAN
    fastify.get('/ean/:ean', productController.getProductsByEan.bind(productController));

    // GET /api/products/near-expiration - Produtos próximos ao vencimento
    fastify.get('/near-expiration', productController.getProductsNearExpiration.bind(productController));

    // GET /api/products/expired - Produtos vencidos
    fastify.get('/expired', productController.getExpiredProducts.bind(productController));

    // POST /api/products - Criar novo produto
    fastify.post('/', productController.createProduct.bind(productController));

    // PUT /api/products/:id - Atualizar produto
    fastify.put('/:id', productController.updateProduct.bind(productController));

    // DELETE /api/products/:id - Deletar produto
    fastify.delete('/:id', productController.deleteProduct.bind(productController));
  }, { prefix: '/api/products' });
}
