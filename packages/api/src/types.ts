export interface PaginatedResponse<TItem = unknown> {
  items: TItem[];
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface ApiResponse<TData = unknown> {
  success: boolean;
  data: TData;
  message: string;
}

export type ApiBaseUrls = {
  PRODUCT_SERVICE: string;
  AWISE_SERVICE: string;
};
