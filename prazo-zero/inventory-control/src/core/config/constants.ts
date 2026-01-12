const isProduction = import.meta.env.MODE === 'production';

export const API_BASE_URLS = {
  PRODUCT_SERVICE: isProduction
    ? 'https://awise.prazozero.com.br/api/v1'
    : 'http://localhost:3003/api/v1',
  AWISE_SERVICE: isProduction
    ? 'https://awise.prazozero.com.br/api/awise'
    : 'http://localhost:3003/api/awise',
} as const;

export const QUERY_CONFIG = {
  STALE_TIME: 5 * 60 * 1000, // 5 minutes
  GC_TIME: 10 * 60 * 1000, // 10 minutes
  RETRY_ATTEMPTS: 2,
  REFETCH_ON_WINDOW_FOCUS: false,
} as const;

export const QUERY_KEYS = {
  PRODUCTS: 'products',
  AWISE_PRODUCTS: 'awise-products',
} as const;

export const TABLE_CONFIG = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [5, 10, 20, 30, 40, 50],
} as const;
