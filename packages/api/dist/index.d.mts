interface PaginatedResponse<TItem = unknown> {
    items: TItem[];
    page: number;
    page_size: number;
    total: number;
    total_pages: number;
    has_next: boolean;
    has_prev: boolean;
}
interface ApiResponse<TData = unknown> {
    success: boolean;
    data: TData;
    message: string;
}
type ApiBaseUrls = {
    PRODUCT_SERVICE: string;
    AWISE_SERVICE: string;
};

declare class ApiError<T = unknown> extends Error {
    status: number;
    data?: T;
    constructor(message: string, status: number, data?: T);
}
type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type RequestOptions<TBody = unknown> = {
    method?: HttpMethod;
    headers?: Record<string, string>;
    query?: Record<string, string | number | boolean | undefined | null>;
    body?: TBody;
    credentials?: RequestCredentials;
    baseUrlKey?: keyof ApiBaseUrls;
    baseUrl?: string;
};
declare function setApiBaseUrls(urls: Partial<ApiBaseUrls>): void;
declare function getApiBaseUrl(key: keyof ApiBaseUrls): string;
declare function request<TResponse = unknown, TBody = unknown>(pathOrUrl: string, options?: RequestOptions<TBody>): Promise<TResponse>;
declare const http: {
    get: <T = unknown>(path: string, opts?: Omit<RequestOptions, "method" | "body">) => Promise<T>;
    post: <T = unknown, B = unknown>(path: string, body?: B, opts?: Omit<RequestOptions<B>, "method">) => Promise<T>;
    put: <T = unknown, B = unknown>(path: string, body?: B, opts?: Omit<RequestOptions<B>, "method">) => Promise<T>;
    patch: <T = unknown, B = unknown>(path: string, body?: B, opts?: Omit<RequestOptions<B>, "method">) => Promise<T>;
    delete: <T = unknown>(path: string, opts?: Omit<RequestOptions, "method" | "body">) => Promise<T>;
};

interface Inventory {
    id: string;
    company_product_id: string;
    batch_number?: string;
    expiry_date?: string;
    registered_date: string;
    quantity_in_stock: number;
    created_at: string;
    updated_at: string;
}
interface Product {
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
interface DirectAwiseProduct {
    id: string;
    name: string;
    code: string;
    barCode: string;
    unit: string;
    price: number;
    service: boolean;
    imagesUrl: string[];
    netWeight: number;
    grossWeight: number;
    purpose: string;
    observation?: string;
    metaProductId: string;
    variations: Record<string, string> | null;
    sendToEcommerce: boolean;
    company: string;
    createdDateTime: string;
    changedDateTime: string;
    supplierReferences: unknown[];
    totalImagesUrl: number;
    margin: number;
    nuvemshopUnrecoverableSyncError: boolean;
    hasAvailableStock: boolean;
    isBellowMinimumStock: boolean;
    isBelowOrMinimumStock: boolean;
    isAboveOrMaximumStock: boolean;
    currentStock: number;
    maximumStock: number;
    minimumStock: number;
    brand?: string;
    htmlDescription?: string;
    metaProductName?: string;
    quantityInSaleIntents?: number;
}
interface DirectAwiseApiResponse {
    success: boolean;
    data: DirectAwiseProduct[];
    message?: string;
}
type ProductListResponse = ApiResponse<PaginatedResponse<Product>>;

declare function transformAwiseProducts(awiseProducts: DirectAwiseProduct[]): Product[];

declare function fetchProducts(): Promise<Product[]>;

declare function fetchAwiseProducts(companyId: string): Promise<Product[]>;

interface UpdateProductObservationRequest {
    observation: string;
}
interface UpdateProductResponse {
    success: boolean;
    data: {
        message: string;
    };
}
declare function updateAwiseProductObservation(productId: string, companyId: string, observation: string): Promise<UpdateProductResponse>;

export { type ApiBaseUrls, ApiError, type ApiResponse, type DirectAwiseApiResponse, type DirectAwiseProduct, type Inventory, type PaginatedResponse, type Product, type ProductListResponse, type UpdateProductObservationRequest, type UpdateProductResponse, fetchAwiseProducts, fetchProducts, getApiBaseUrl, http, request, setApiBaseUrls, transformAwiseProducts, updateAwiseProductObservation };
