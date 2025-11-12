var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// src/http/client.ts
import { getAccessToken } from "@prazo-zero/session";
var ApiError = class extends Error {
  constructor(message, status, data) {
    super(message);
    __publicField(this, "status");
    __publicField(this, "data");
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
};
var DEFAULT_BASE_URLS = {
  PRODUCT_SERVICE: "/api/v1",
  AWISE_SERVICE: "/api/awise"
};
var configuredBaseUrls = {};
function setApiBaseUrls(urls) {
  configuredBaseUrls = { ...configuredBaseUrls, ...urls };
}
function getApiBaseUrl(key) {
  return configuredBaseUrls[key] ?? DEFAULT_BASE_URLS[key];
}
function isAbsoluteUrl(url) {
  return /^https?:\/\//i.test(url);
}
function buildUrl(pathOrUrl, opts) {
  if (isAbsoluteUrl(pathOrUrl)) {
    return pathOrUrl;
  }
  const base = opts?.baseUrl ?? (opts?.baseUrlKey ? getApiBaseUrl(opts.baseUrlKey) : "");
  const full = `${base}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
  const url = new URL(full, window?.location?.origin);
  if (opts?.query) {
    Object.entries(opts.query).forEach(([k, v]) => {
      if (v === void 0 || v === null) return;
      url.searchParams.set(k, String(v));
    });
  }
  return url.toString();
}
async function request(pathOrUrl, options = {}) {
  const token = getAccessToken();
  const headers = {
    "Content-Type": "application/json",
    ...token ? { Authorization: `Bearer ${token}` } : {},
    ...options.headers ?? {}
  };
  const url = buildUrl(pathOrUrl, options);
  const response = await fetch(url, {
    method: options.method ?? "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : void 0
  });
  const contentType = response.headers.get("Content-Type") || "";
  const isJson = contentType.includes("application/json");
  if (!response.ok) {
    let errorPayload = void 0;
    try {
      errorPayload = isJson ? await response.json() : await response.text();
    } catch (_) {
    }
    const message = (typeof errorPayload === "object" && errorPayload && "message" in errorPayload ? String(errorPayload.message) : void 0) || `HTTP error! status: ${response.status}`;
    throw new ApiError(message, response.status, errorPayload);
  }
  if (!isJson) {
    return await response.text();
  }
  return await response.json();
}
var http = {
  get: (path, opts = {}) => request(path, { ...opts, method: "GET" }),
  post: (path, body, opts = {}) => request(path, { ...opts, method: "POST", body }),
  put: (path, body, opts = {}) => request(path, { ...opts, method: "PUT", body }),
  patch: (path, body, opts = {}) => request(path, { ...opts, method: "PATCH", body }),
  delete: (path, opts = {}) => request(path, { ...opts, method: "DELETE" })
};

// src/products/core/transform.ts
function transformAwiseProducts(awiseProducts) {
  return awiseProducts.map((product) => {
    return {
      id: product.id,
      name: product.name || "",
      unit: product.unit || "UN",
      ean: product.barCode || "",
      company_id: "awise",
      total_stock: typeof product.currentStock === "number" ? product.currentStock : 0,
      display_name: product.name || "",
      created_at: product.createdDateTime || "",
      updated_at: product.changedDateTime || "",
      brand: product.brand || product.purpose || "",
      weight: typeof product.netWeight === "number" ? product.netWeight : 0,
      custom_name: product.code || "",
      observation: product.observation,
      variations: product.variations && typeof product.variations === "object" && product.variations !== null ? product.variations : void 0,
      attributes: product
    };
  });
}

// src/products/clients/product-service.ts
async function fetchProducts() {
  const result = await http.get("/products", {
    baseUrlKey: "PRODUCT_SERVICE"
  });
  if (!result.success || !result.data) {
    throw new Error(result.message || "Failed to fetch products");
  }
  return result.data.items || [];
}

// src/products/clients/awise-service.ts
async function fetchAwiseProducts(companyId) {
  if (!companyId) {
    throw new Error("Company ID is required to fetch products.");
  }
  const result = await http.get("/products", {
    baseUrlKey: "AWISE_SERVICE",
    query: { company_id: companyId }
  });
  if (!result.success || !result.data) {
    throw new Error(result.message || "Failed to fetch awise products");
  }
  return transformAwiseProducts(result.data);
}

// src/products/clients/awise-update.ts
async function updateAwiseProductObservation(productId, companyId, observation) {
  if (!productId) {
    throw new Error("Product ID is required to update product.");
  }
  if (!companyId) {
    throw new Error("Company ID is required to update product.");
  }
  const result = await http.patch(
    `/products/${productId}`,
    { observation },
    {
      baseUrlKey: "AWISE_SERVICE",
      query: { company_id: companyId }
    }
  );
  if (!result.success) {
    throw new Error("Failed to update product observation");
  }
  return result;
}
export {
  ApiError,
  fetchAwiseProducts,
  fetchProducts,
  getApiBaseUrl,
  http,
  request,
  setApiBaseUrls,
  transformAwiseProducts,
  updateAwiseProductObservation
};
//# sourceMappingURL=index.mjs.map