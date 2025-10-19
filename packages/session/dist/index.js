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
  DEFAULT_CONFIG: () => DEFAULT_CONFIG,
  SessionManager: () => SessionManager,
  clearSession: () => clearSession,
  deleteCookie: () => deleteCookie,
  getAccessToken: () => getAccessToken,
  getAuthHeaders: () => getAuthHeaders,
  getBrowserCookie: () => getBrowserCookie,
  getSessionData: () => getSessionData,
  getSessionId: () => getSessionId,
  getUserEmail: () => getUserEmail,
  getUserFullName: () => getUserFullName,
  getUserId: () => getUserId,
  getUserRole: () => getUserRole,
  hasAnyRole: () => hasAnyRole,
  hasRole: () => hasRole,
  isSessionValid: () => isSessionValid,
  sessionManager: () => defaultSessionManager,
  setBrowserCookie: () => setBrowserCookie,
  setSession: () => setSession
});
module.exports = __toCommonJS(index_exports);

// src/cookie-utils.ts
function serializeCookie(name, value, options = {}) {
  const enc = encodeURIComponent;
  const serialized = [`${enc(name)}=${enc(value)}`];
  if (options.domain) {
    serialized.push(`Domain=${options.domain}`);
  }
  if (options.path) {
    serialized.push(`Path=${options.path}`);
  }
  if (options.expires) {
    serialized.push(`Expires=${options.expires.toUTCString()}`);
  }
  if (options.maxAge) {
    serialized.push(`Max-Age=${options.maxAge}`);
  }
  if (options.secure) {
    serialized.push("Secure");
  }
  if (options.httpOnly) {
    serialized.push("HttpOnly");
  }
  if (options.sameSite) {
    serialized.push(`SameSite=${options.sameSite}`);
  }
  return serialized.join("; ");
}
function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) {
    return cookies;
  }
  const items = cookieHeader.split(";");
  for (const item of items) {
    const [name, value] = item.trim().split("=");
    if (name && value) {
      try {
        cookies[decodeURIComponent(name)] = decodeURIComponent(value);
      } catch (e) {
        continue;
      }
    }
  }
  return cookies;
}
function getCookie(name, cookieHeader) {
  const cookies = parseCookies(cookieHeader);
  return cookies[name];
}
function setBrowserCookie(name, value, options = {}) {
  if (typeof document === "undefined") {
    throw new Error(
      "setBrowserCookie can only be called in a browser environment"
    );
  }
  document.cookie = serializeCookie(name, value, options);
}
function getBrowserCookie(name) {
  if (typeof document === "undefined") {
    throw new Error(
      "getBrowserCookie can only be called in a browser environment"
    );
  }
  return getCookie(name, document.cookie);
}
function deleteCookie(name, options = {}) {
  const deleteOptions = {
    ...options,
    expires: /* @__PURE__ */ new Date(0),
    maxAge: 0
  };
  if (typeof document !== "undefined") {
    document.cookie = serializeCookie(name, "", deleteOptions);
  }
}

// src/session-manager.ts
var SessionManager = class {
  constructor(config) {
    __publicField(this, "config");
    __publicField(this, "eventListeners", /* @__PURE__ */ new Map());
    __publicField(this, "storageKey", "session_data");
    this.config = config;
  }
  setSession(sessionData) {
    if (typeof window === "undefined") {
      console.warn("setSession called outside browser environment");
      return;
    }
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(sessionData));
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: this.storageKey,
          newValue: JSON.stringify(sessionData),
          url: window.location.href
        })
      );
      this.notifySessionChanged();
    } catch (error) {
      console.error("Failed to store session data:", error);
      throw new Error("Failed to set session data");
    }
  }
  clearSession() {
    if (typeof window !== "undefined") {
      localStorage.removeItem(this.storageKey);
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: this.storageKey,
          newValue: null,
          url: window.location.href
        })
      );
    }
    deleteCookie(this.config.cookieName, this.config.cookieOptions);
    this.notifySessionChanged();
  }
  isSessionValid() {
    try {
      const sessionData = this.getSessionData();
      if (!sessionData) {
        return false;
      }
      const now = Math.floor(Date.now() / 1e3);
      return sessionData.expiresAt > now;
    } catch (error) {
      return false;
    }
  }
  getSessionData() {
    if (typeof window === "undefined") {
      return null;
    }
    try {
      const data = localStorage.getItem(this.storageKey);
      if (!data) {
        return null;
      }
      const sessionData = JSON.parse(data);
      if (!sessionData.userId || !sessionData.email || !sessionData.role || !sessionData.expiresAt || !sessionData.issuedAt || !sessionData.sessionId) {
        console.error("Invalid session data structure");
        return null;
      }
      return sessionData;
    } catch (error) {
      console.error("Failed to parse session data:", error);
      return null;
    }
  }
  getUserId() {
    const sessionData = this.getSessionData();
    return sessionData?.userId || null;
  }
  getUserEmail() {
    const sessionData = this.getSessionData();
    return sessionData?.email || null;
  }
  getUserRole() {
    const sessionData = this.getSessionData();
    return sessionData?.role || null;
  }
  getUserFullName() {
    const sessionData = this.getSessionData();
    if (!sessionData) {
      return null;
    }
    const { firstName, lastName } = sessionData;
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    }
    if (firstName) {
      return firstName;
    }
    if (lastName) {
      return lastName;
    }
    return null;
  }
  getSessionId() {
    const sessionData = this.getSessionData();
    return sessionData?.sessionId || null;
  }
  hasRole(role) {
    const userRole = this.getUserRole();
    return userRole === role;
  }
  hasAnyRole(roles) {
    const userRole = this.getUserRole();
    return userRole ? roles.includes(userRole) : false;
  }
  on(event, callback) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, /* @__PURE__ */ new Set());
    }
    this.eventListeners.get(event).add(callback);
  }
  off(event, callback) {
    if (this.eventListeners.has(event)) {
      if (callback) {
        const callbacks = this.eventListeners.get(event);
        callbacks.delete(callback);
        if (callbacks.size === 0) {
          this.eventListeners.delete(event);
        }
      } else {
        this.eventListeners.delete(event);
      }
    }
  }
  notifySessionChanged() {
    const listeners = this.eventListeners.get("onSessionChanged");
    if (listeners) {
      const session = this.getSession();
      listeners.forEach((callback) => {
        try {
          callback(session);
        } catch (error) {
          console.error("Error in session change callback:", error);
        }
      });
    }
  }
  getSession() {
    const sessionData = this.getSessionData();
    if (!sessionData) {
      return null;
    }
    const userSession = {
      user: {
        id: sessionData.userId,
        email: sessionData.email,
        name: this.getUserFullName() || sessionData.userId,
        emailVerified: true,
        createdAt: new Date(sessionData.issuedAt * 1e3).toISOString(),
        updatedAt: new Date(sessionData.issuedAt * 1e3).toISOString()
      },
      company: null,
      preferences: {},
      session: {
        token: sessionData.accessToken || "",
        refreshToken: "",
        expiresAt: new Date(sessionData.expiresAt * 1e3),
        createdAt: new Date(sessionData.issuedAt * 1e3),
        lastActivity: new Date(sessionData.issuedAt * 1e3)
      },
      permissions: []
    };
    return userSession;
  }
  async fetchSession() {
    return this.getSession();
  }
  async getAuthHeaders() {
    const sessionData = this.getSessionData();
    if (!sessionData) {
      return {};
    }
    const accessToken = sessionData.accessToken;
    const headers = {};
    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }
    return headers;
  }
};

// src/index.ts
var DEFAULT_CONFIG = {
  cookieName: "auth-session",
  cookieOptions: {
    path: "/",
    secure: true,
    httpOnly: true,
    sameSite: "lax",
    maxAge: 24 * 60 * 60
  }
};
var defaultSessionManager = new SessionManager(DEFAULT_CONFIG);
function setSession(sessionData) {
  defaultSessionManager.setSession(sessionData);
}
async function clearSession() {
  defaultSessionManager.clearSession();
}
function isSessionValid() {
  return defaultSessionManager.isSessionValid();
}
function getSessionData() {
  return defaultSessionManager.getSessionData();
}
function getUserId() {
  return defaultSessionManager.getUserId();
}
function getUserEmail() {
  return defaultSessionManager.getUserEmail();
}
function getUserRole() {
  return defaultSessionManager.getUserRole();
}
function getUserFullName() {
  return defaultSessionManager.getUserFullName();
}
function getSessionId() {
  return defaultSessionManager.getSessionId();
}
function getAccessToken() {
  const sessionData = defaultSessionManager.getSessionData();
  return sessionData?.accessToken || null;
}
function hasRole(role) {
  return defaultSessionManager.hasRole(role);
}
function hasAnyRole(roles) {
  return defaultSessionManager.hasAnyRole(roles);
}
async function getAuthHeaders() {
  return defaultSessionManager.getAuthHeaders();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEFAULT_CONFIG,
  SessionManager,
  clearSession,
  deleteCookie,
  getAccessToken,
  getAuthHeaders,
  getBrowserCookie,
  getSessionData,
  getSessionId,
  getUserEmail,
  getUserFullName,
  getUserId,
  getUserRole,
  hasAnyRole,
  hasRole,
  isSessionValid,
  sessionManager,
  setBrowserCookie,
  setSession
});
//# sourceMappingURL=index.js.map