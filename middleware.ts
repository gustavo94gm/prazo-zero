import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { AUTH_ROUTES, DEFAULT_REDIRECT, PROTECTED_ROUTES } from "@/lib/routes";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const logDebug = (message: string) => {
    if (process.env.NODE_ENV === "development") {
      console.log(message);
    }
  };

  logDebug(`[Middleware] Processando: ${pathname}`);

  let isAuthenticated = false;
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    isAuthenticated = !!session?.user;
    if (isAuthenticated) {
      logDebug(`[Middleware] Usuário autenticado: ${session?.user.id}`);
    } else {
      logDebug(`[Middleware] Nenhuma sessão válida encontrada`);
    }
  } catch (error) {
    logDebug(`[Middleware] Erro ao verificar sessão: ${error}`);
  }

  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route)
  );
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  if (!isAuthenticated && isProtectedRoute) {
    logDebug(
      `[Middleware] Não autenticado, redirecionando ${pathname} -> /sign-in`
    );
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  if (isAuthenticated && (isAuthRoute || pathname === "/")) {
    logDebug(
      `[Middleware] Autenticado, redirecionando ${pathname} -> ${DEFAULT_REDIRECT}`
    );
    return NextResponse.redirect(new URL(DEFAULT_REDIRECT, request.url));
  }

  const response = NextResponse.next();
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
  response.headers.set("x-client-ip", clientIp);

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - Arquivos estáticos
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
