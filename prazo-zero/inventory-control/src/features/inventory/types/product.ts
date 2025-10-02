export interface Inventory {
  id: string;
  company_product_id: string;
  batch_number?: string;
  expiry_date?: string;
  registered_date: string;
  quantity_in_stock: number;
  created_at: string;
  updated_at: string;
}

import type { AwiseProductAttributes } from './awise';

export interface Product {
  ean: string;
  name: string;
  brand?: string;
  weight?: number;
  unit: string;
  id: string;
  company_id: string;
  custom_name?: string;
  total_stock: number;
  display_name: string;
  created_at: string;
  updated_at: string;
  variations?: Record<string, string>;
  attributes?: AwiseProductAttributes;
  inventories?: Inventory[];
}

export interface PaginatedResponse {
  items: Product[];
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface ApiResponse {
  success: boolean;
  data: PaginatedResponse;
  message: string;
}
