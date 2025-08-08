import { NextRequest, NextResponse } from "next/server";
import { AUTH_ROUTES, DEFAULT_REDIRECT, PROTECTED_ROUTES } from "@/lib/routes";

async function checkAuthWithService(request: NextRequest): Promise<boolean> {
  try {
    const authServiceUrl = process.env.NODE_ENV === "production" 
      ? process.env.BETTER_AUTH_URL 
      : "http://localhost:3001";

    const response = await fetch(`${authServiceUrl}/api/auth/get-session`, {
      headers: {
        Cookie: request.headers.get("Cookie") || "",
      },
    });

    if (response.ok) {
      const session = await response.json();
      return !!session?.user;
    }
    return false;
  } catch (error) {
    console.error("[Middleware] Error checking auth service:", error);
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const logDebug = (message: string) => {
    if (process.env.NODE_ENV === "development") {
      console.log(message);
    }
  };

  logDebug(`[Middleware] Processando: ${pathname}`);

  const isAuthenticated = await checkAuthWithService(request);
  
  if (isAuthenticated) {
    logDebug(`[Middleware] Usuário autenticado via auth service`);
  } else {
    logDebug(`[Middleware] Nenhuma sessão válida encontrada no auth service`);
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
