// Configuração do cliente para comunicação com database-service
const DATABASE_SERVICE_URL = process.env.DATABASE_SERVICE_URL || 'http://localhost:3002';

interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  count?: number;
}

interface CreateProductPayload {
  produto_ean: string;
  mercado_id: number;
  data_de_validade: string;
  lote: string;
  quantidade_em_estoque: number;
  nome_do_produto?: string;
  peso_do_produto?: string | number;
}

interface UpdateProductPayload {
  produto_ean?: string;
  mercado_id?: number;
  data_de_validade?: string;
  lote?: string;
  quantidade_em_estoque?: number;
  nome_do_produto?: string;
  peso_do_produto?: string | number;
}

class DatabaseServiceClient {
  private baseUrl: string;

  constructor(baseUrl: string = DATABASE_SERVICE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Erro na requisição para ${endpoint}:`, error);
      throw error;
    }
  }

  // Products API
  async getAllProducts() {
    return this.request('/api/products');
  }

  async getProductById(id: number) {
    return this.request(`/api/products/${id}`);
  }

  async getProductsByEan(ean: string) {
    return this.request(`/api/products/ean/${ean}`);
  }

  async getProductsNearExpiration(days: number = 14) {
    return this.request(`/api/products/near-expiration?days=${days}`);
  }

  async getExpiredProducts() {
    return this.request('/api/products/expired');
  }

  async createProduct(product: CreateProductPayload) {
    return this.request('/api/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
  }

  async updateProduct(id: number, product: UpdateProductPayload) {
    return this.request(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    });
  }

  async deleteProduct(id: number) {
    return this.request(`/api/products/${id}`, {
      method: 'DELETE',
    });
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }
}

export const databaseClient = new DatabaseServiceClient();
export type { ApiResponse };
