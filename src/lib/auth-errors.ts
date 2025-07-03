/**
 * Utilitários para tratamento de erros de autenticação do Better Auth
 */

export interface AuthError {
  message?: string;
  code?: string;
  status?: number;
  statusText?: string;
}

/**
 * Códigos de erro específicos do Better Auth
 */
export const AUTH_ERROR_CODES = {
  USER_NOT_FOUND: "USER_NOT_FOUND",
  INVALID_CREDENTIALS: "INVALID_CREDENTIALS",
  SIGNUP_DISABLED: "SIGNUP_DISABLED",
  EMAIL_NOT_VERIFIED: "EMAIL_NOT_VERIFIED",
  TOO_MANY_ATTEMPTS: "TOO_MANY_ATTEMPTS",
  INVALID_TOKEN: "INVALID_TOKEN",
  TOKEN_EXPIRED: "TOKEN_EXPIRED",
} as const;

/**
 * Mensagens de erro em português
 */
export const ERROR_MESSAGES = {
  [AUTH_ERROR_CODES.USER_NOT_FOUND]:
    "Esta conta não existe. Verifique o email ou crie uma nova conta.",
  [AUTH_ERROR_CODES.INVALID_CREDENTIALS]: "Email ou senha incorretos.",
  [AUTH_ERROR_CODES.SIGNUP_DISABLED]:
    "O registro de novas contas está desabilitado no momento.",
  [AUTH_ERROR_CODES.EMAIL_NOT_VERIFIED]:
    "Por favor, verifique seu email antes de fazer login.",
  [AUTH_ERROR_CODES.TOO_MANY_ATTEMPTS]:
    "Muitas tentativas. Tente novamente em alguns minutos.",
  [AUTH_ERROR_CODES.INVALID_TOKEN]: "Código inválido ou expirado.",
  [AUTH_ERROR_CODES.TOKEN_EXPIRED]:
    "Este código expirou. Solicite um novo código.",
  DEFAULT: "Ocorreu um erro inesperado. Tente novamente.",
} as const;

/**
 * Mapeia mensagens de erro do Better Auth para códigos internos
 */
function getErrorCode(errorMessage: string): keyof typeof ERROR_MESSAGES {
  const message = errorMessage.toLowerCase();

  if (
    message.includes("user not found") ||
    message.includes("usuário não encontrado")
  ) {
    return AUTH_ERROR_CODES.USER_NOT_FOUND;
  }

  if (
    message.includes("invalid credentials") ||
    message.includes("credenciais inválidas")
  ) {
    return AUTH_ERROR_CODES.INVALID_CREDENTIALS;
  }

  if (
    message.includes("signup disabled") ||
    message.includes("registro desabilitado")
  ) {
    return AUTH_ERROR_CODES.SIGNUP_DISABLED;
  }

  if (
    message.includes("email not verified") ||
    message.includes("email não verificado")
  ) {
    return AUTH_ERROR_CODES.EMAIL_NOT_VERIFIED;
  }

  if (
    message.includes("too many attempts") ||
    message.includes("muitas tentativas")
  ) {
    return AUTH_ERROR_CODES.TOO_MANY_ATTEMPTS;
  }

  if (message.includes("invalid token") || message.includes("token inválido")) {
    return AUTH_ERROR_CODES.INVALID_TOKEN;
  }

  if (message.includes("expired") || message.includes("expirado")) {
    return AUTH_ERROR_CODES.TOKEN_EXPIRED;
  }

  return "DEFAULT";
}

/**
 * Extrai a mensagem de erro de diferentes tipos de erro
 */
function extractErrorMessage(error: AuthError | Error | string): string {
  if (typeof error === "string") {
    return error;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return error.message || error.statusText || "Erro desconhecido";
}

/**
 * Formata erros de autenticação para exibição ao usuário
 */
export function formatAuthError(error: AuthError | Error | string): string {
  const message = extractErrorMessage(error);
  const errorCode = getErrorCode(message);
  return ERROR_MESSAGES[errorCode];
}

/**
 * Verifica se o erro indica que o usuário não existe
 */
export function isUserNotFoundError(
  error: AuthError | Error | string
): boolean {
  const message = extractErrorMessage(error);
  return getErrorCode(message) === AUTH_ERROR_CODES.USER_NOT_FOUND;
}

/**
 * Verifica se o erro indica que o registro está desabilitado
 */
export function isSignUpDisabledError(
  error: AuthError | Error | string
): boolean {
  const message = extractErrorMessage(error);
  return getErrorCode(message) === AUTH_ERROR_CODES.SIGNUP_DISABLED;
}

/**
 * Verifica se o erro indica muitas tentativas
 */
export function isTooManyAttemptsError(
  error: AuthError | Error | string
): boolean {
  const message = extractErrorMessage(error);
  return getErrorCode(message) === AUTH_ERROR_CODES.TOO_MANY_ATTEMPTS;
}
