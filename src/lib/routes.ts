/**
 * An array of routes that are accessible to the public.
 * These routes do not require authentication.
 * @type {string[]}
 */
export const PUBLIC_ROUTES = ["/check-email"];

/**
 * An array of routes that are used for authentication.
 * These routes will redirect logged in users to the default redirect path.
 * @type {string[]}
 */
export const AUTH_ROUTES = ["/sign-in", "/sign-up"];

/**
 * The prefix for API authentication routes.
 * Routes that start with this prefix are used for API authentication purposes.
 * @type {string}
 */
export const API_AUTH_PREFIX = "/api/auth";

/**
 * The default redirect path after a user logs in.
 * @type {string}
 */
export const DEFAULT_REDIRECT = "/home";

/**
 * An array of routes that are protected and require authentication.
 * @type {string[]}
 */
export const PROTECTED_ROUTES = [
  "/home",
  "/dashboard",
  "/cadastro",
  "/controle",
  "/avisos",
  "/saidas",
  "/etiquetas",
  "/doe",
];
