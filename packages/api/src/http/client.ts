import { getAccessToken } from '@prazo-zero/session';
import type { ApiBaseUrls } from '../types';

export class ApiError<T = unknown> extends Error {
  public status: number;
  public data?: T;

  constructor(message: string, status: number, data?: T) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type RequestOptions<TBody = unknown> = {
  method?: HttpMethod;
  headers?: Record<string, string>;
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: TBody;
  credentials?: RequestCredentials;
  baseUrlKey?: keyof ApiBaseUrls;
  baseUrl?: string;
};

const DEFAULT_BASE_URLS: ApiBaseUrls = {
  PRODUCT_SERVICE: '/api/v1',
  AWISE_SERVICE: '/api/awise',
};

let configuredBaseUrls: Partial<ApiBaseUrls> = {};

export function setApiBaseUrls(urls: Partial<ApiBaseUrls>) {
  configuredBaseUrls = { ...configuredBaseUrls, ...urls };
}

export function getApiBaseUrl(key: keyof ApiBaseUrls): string {
  return configuredBaseUrls[key] ?? DEFAULT_BASE_URLS[key];
}

function isAbsoluteUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

function buildUrl(pathOrUrl: string, opts?: RequestOptions): string {
  if (isAbsoluteUrl(pathOrUrl)) {
    return pathOrUrl;
  }

  const base = opts?.baseUrl ?? (opts?.baseUrlKey ? getApiBaseUrl(opts.baseUrlKey) : '');
  const full = `${base}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;

  const url = new URL(full, window?.location?.origin);

  if (opts?.query) {
    Object.entries(opts.query).forEach(([k, v]) => {
      if (v === undefined || v === null) return;
      url.searchParams.set(k, String(v));
    });
  }

  return url.toString();
}

export async function request<TResponse = unknown, TBody = unknown>(
  pathOrUrl: string,
  options: RequestOptions<TBody> = {}
): Promise<TResponse> {
  const token = getAccessToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers ?? {}),
  };

  const url = buildUrl(pathOrUrl, options);

  const response = await fetch(url, {
    method: options.method ?? 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const contentType = response.headers.get('Content-Type') || '';
  const isJson = contentType.includes('application/json');

  if (!response.ok) {
    let errorPayload: unknown = undefined;
    try {
      errorPayload = isJson ? await response.json() : await response.text();
    } catch (_) {
    }

    const message =
      (typeof errorPayload === 'object' && errorPayload && 'message' in errorPayload
        ? String((errorPayload as any).message)
        : undefined) || `HTTP error! status: ${response.status}`;

    throw new ApiError(message, response.status, errorPayload);
  }

  if (!isJson) {
    return (await response.text()) as TResponse;
  }

  return (await response.json()) as TResponse;
}

export const http = {
  get: <T = unknown>(path: string, opts: Omit<RequestOptions, 'method' | 'body'> = {}) =>
    request<T>(path, { ...opts, method: 'GET' }),
  post: <T = unknown, B = unknown>(path: string, body?: B, opts: Omit<RequestOptions<B>, 'method'> = {}) =>
    request<T, B>(path, { ...opts, method: 'POST', body }),
  put: <T = unknown, B = unknown>(path: string, body?: B, opts: Omit<RequestOptions<B>, 'method'> = {}) =>
    request<T, B>(path, { ...opts, method: 'PUT', body }),
  patch: <T = unknown, B = unknown>(path: string, body?: B, opts: Omit<RequestOptions<B>, 'method'> = {}) =>
    request<T, B>(path, { ...opts, method: 'PATCH', body }),
  delete: <T = unknown>(path: string, opts: Omit<RequestOptions, 'method' | 'body'> = {}) =>
    request<T>(path, { ...opts, method: 'DELETE' }),
};
