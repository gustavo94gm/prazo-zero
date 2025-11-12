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
  attributes?: Record<string, unknown>;
  inventories?: Inventory[];
  code?: string;
  barCode?: string;
  price?: number;
  service?: boolean;
  imagesUrl?: string[];
  netWeight?: number;
  grossWeight?: number;
  purpose?: string;
  observation?: string;
  metaProductId?: string;
  sendToEcommerce?: boolean;
  company?: string;
  createdDateTime?: string;
  changedDateTime?: string;
  supplierReferences?: unknown[];
  totalImagesUrl?: number;
  margin?: number;
  nuvemshopUnrecoverableSyncError?: boolean;
  hasAvailableStock?: boolean;
  isBellowMinimumStock?: boolean;
  isBelowOrMinimumStock?: boolean;
  isAboveOrMaximumStock?: boolean;
  currentStock?: number;
  maximumStock?: number;
  minimumStock?: number;
  htmlDescription?: string;
  metaProductName?: string;
  quantityInSaleIntents?: number;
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
