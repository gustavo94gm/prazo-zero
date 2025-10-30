"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  AuthApiError: () => AuthApiError,
  AuthClient: () => AuthClient,
  AuthContext: () => AuthContext,
  AuthNetworkError: () => AuthNetworkError,
  AuthProvider: () => AuthProvider,
  createAuthClient: () => createAuthClient,
  magicLinkSchema: () => magicLinkSchema,
  otpSchema: () => otpSchema,
  useAuth: () => useAuth,
  useAuthLoading: () => useAuthLoading,
  useIsAuthenticated: () => useIsAuthenticated,
  useUser: () => useUser
});
module.exports = __toCommonJS(index_exports);

// src/core/auth-client.ts
var import_session = require("@prazo-zero/session");

// src/core/logger.ts
var isDevelopment = process.env.NODE_ENV === "development";
var logger = {
  debug: (...args) => {
    if (isDevelopment) {
      console.log("[AuthSDK]", ...args);
    }
  },
  warn: (...args) => {
    if (isDevelopment) {
      console.warn("[AuthSDK]", ...args);
    }
  },
  error: (...args) => {
    console.error("[AuthSDK]", ...args);
  }
};

// src/core/errors.ts
var AuthApiError = class extends Error {
  constructor(message, status, data) {
    super(message);
    __publicField(this, "status");
    __publicField(this, "data");
    this.name = "AuthApiError";
    this.status = status;
    this.data = data;
  }
};
var AuthNetworkError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "AuthNetworkError";
  }
};

// src/core/auth-client.ts
var AuthClient = class {
  constructor(options) {
    __publicField(this, "authServiceURL");
    this.authServiceURL = options.authServiceURL || options.baseURL;
  }
  async request(endpoint, options = {}) {
    const url = `${this.authServiceURL}${endpoint}`;
    logger.debug(`Requesting ${options.method || "GET"} ${url}`);
    const authHeaders = await import_session.sessionManager.getAuthHeaders();
    const config = {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders,
        ...options.headers
      }
    };
    try {
      const response = await fetch(url, config);
      logger.debug(`Response from ${url}: ${response.status}`);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new AuthApiError(
          errorData.message || `HTTP Error: ${response.status}`,
          response.status,
          errorData
        );
      }
      if (response.status === 204) {
        return void 0;
      }
      return await response.json();
    } catch (error) {
      if (error instanceof AuthApiError) {
        throw error;
      }
      logger.error("Network request failed:", error);
      throw new AuthNetworkError(error.message);
    }
  }
  async signOut() {
    try {
      await this.request("/api/v1/auth/logout", { method: "POST" });
    } catch (error) {
      logger.error(
        "Server-side logout failed. Clearing session locally anyway.",
        error
      );
    } finally {
      await import_session.sessionManager.clearSession();
    }
  }
  async checkEmail(email) {
    return this.request("/api/v1/auth/check-email", {
      method: "POST",
      body: JSON.stringify({ email })
    });
  }
  signInWithProvider(provider) {
    window.location.href = `${this.authServiceURL}/api/v1/auth/${provider}/login`;
  }
  async sendMagicLink(data) {
    await this.request("/api/v1/auth/magic-link", {
      method: "POST",
      body: JSON.stringify(data)
    });
  }
  async signUp(data) {
    await this.request("/api/v1/auth/magic-link", {
      method: "POST",
      body: JSON.stringify(data)
    });
  }
  async verifyMagicLink(token) {
    const response = await this.request(`/api/v1/auth/magic-link/callback?token=${token}`, {
      method: "GET"
    });
    if (response.session_data) {
      import_session.sessionManager.setSession(response.session_data);
    }
  }
  async sendOTP(data) {
    await this.request("/api/v1/auth/otp/generate", {
      method: "POST",
      body: JSON.stringify(data)
    });
  }
  async verifyOTP(data) {
    const response = await this.request("/api/v1/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify(data)
    });
    logger.debug("OTP verification response:", response);
    if (response.session_data) {
      logger.debug("Storing session data:", response.session_data);
      import_session.sessionManager.setSession(response.session_data);
      logger.debug("Session stored successfully");
    } else {
      logger.error("No session_data in response");
    }
  }
  async refreshToken(refreshToken) {
    const response = await this.request("/api/v1/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refresh_token: refreshToken })
    });
    if (response.session_data) {
      import_session.sessionManager.setSession(response.session_data);
    }
  }
};
var createAuthClient = (options) => new AuthClient(options);

// src/core/types.ts
var import_zod = require("zod");
var magicLinkSchema = import_zod.z.object({
  email: import_zod.z.email("Por favor, insira um endere\xE7o de e-mail v\xE1lido"),
  name: import_zod.z.string().optional()
});
var otpSchema = import_zod.z.object({
  email: import_zod.z.email("Por favor, insira um endere\xE7o de e-mail v\xE1lido"),
  otp: import_zod.z.string().length(6, "O c\xF3digo OTP deve ter 6 d\xEDgitos")
});

// src/react/AuthProvider.tsx
var import_react = require("react");
var import_session2 = require("@prazo-zero/session");
var import_jsx_runtime = require("react/jsx-runtime");
var AuthContext = (0, import_react.createContext)(null);
function AuthProvider({ children, authClient }) {
  const [user, setUser] = (0, import_react.useState)(null);
  const [isLoading, setIsLoading] = (0, import_react.useState)(true);
  (0, import_react.useEffect)(() => {
    const initializeAuth = async () => {
      let maxRetries = 3;
      let retryCount = 0;
      let session = null;
      let lastError = null;
      while (retryCount <= maxRetries) {
        try {
          console.log(
            `Attempting to initialize session (attempt ${retryCount + 1}/${maxRetries + 1})`
          );
          session = import_session2.sessionManager.getSession();
          console.log(
            "Session initialization successful:",
            session ? "User found" : "No user"
          );
          break;
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.error(
            `Session initialization attempt ${retryCount + 1} failed:`,
            error
          );
          retryCount++;
          if (retryCount <= maxRetries) {
            const delay = Math.pow(2, retryCount) * 100;
            console.log(`Retrying in ${delay}ms...`);
            await new Promise((resolve) => setTimeout(resolve, delay));
          }
        }
      }
      if (session) {
        setUser(session.user);
      } else {
        setUser(null);
        if (lastError) {
          console.error(
            "Session initialization failed after all retries:",
            lastError
          );
        }
      }
      setIsLoading(false);
    };
    initializeAuth();
    const handleSessionChange = (session) => {
      console.log(
        "Session changed event received:",
        session ? "User found" : "No user"
      );
      setUser(session?.user ?? null);
    };
    import_session2.sessionManager.on("onSessionChanged", handleSessionChange);
    return () => {
      import_session2.sessionManager.off("onSessionChanged");
    };
  }, []);
  const signOut = async () => {
    await authClient.signOut();
  };
  const value = (0, import_react.useMemo)(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      authClient,
      signOut
    }),
    [user, isLoading, authClient]
  );
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthContext.Provider, { value, children });
}

// src/react/hooks.ts
var import_react2 = require("react");
function useAuth() {
  const context = (0, import_react2.useContext)(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return context;
}
function useUser() {
  const { user } = useAuth();
  return user;
}
function useIsAuthenticated() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated;
}
function useAuthLoading() {
  const { isLoading } = useAuth();
  return isLoading;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AuthApiError,
  AuthClient,
  AuthContext,
  AuthNetworkError,
  AuthProvider,
  createAuthClient,
  magicLinkSchema,
  otpSchema,
  useAuth,
  useAuthLoading,
  useIsAuthenticated,
  useUser
});
//# sourceMappingURL=index.js.map