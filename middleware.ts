import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Função utilitária para logs condicionais (apenas em desenvolvimento)
  const logDebug = (message: string) => {
    if (process.env.NODE_ENV === "development") {
      console.log(message);
    }
  };

  logDebug(`[Middleware] Processando: ${pathname}`);

  // Verificar se há uma sessão válida usando Better Auth
  let isAuthenticated = false;
  let userId: string | undefined;

  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    isAuthenticated = !!session?.user;
    userId = session?.user?.id;

    if (isAuthenticated && userId) {
      logDebug(`[Middleware] Usuário autenticado: ${userId}`);
    } else {
      logDebug(`[Middleware] Nenhuma sessão válida encontrada`);
    }
  } catch (error) {
    logDebug(`[Middleware] Erro ao verificar sessão: ${error}`);
    isAuthenticated = false;
  }

  // Definir rotas que precisam de autenticação
  const protectedPaths = [
    "/home",
    "/dashboard",
    "/cadastro",
    "/controle",
    "/avisos",
    "/saidas",
    "/etiquetas",
    "/doe",
  ];

  // Definir rotas de autenticação que não precisam de autenticação
  const authPaths = ["/sign-in", "/sign-up", "/check-email"];

  // Verificar se é uma rota protegida
  const isProtectedRoute = protectedPaths.some((path) =>
    pathname.startsWith(path)
  );

  // Verificar se é uma rota de autenticação
  const isAuthRoute = authPaths.some((path) => pathname.startsWith(path));

  // Se não está autenticado e tenta acessar rota protegida -> redirecionar para login
  if (!isAuthenticated && isProtectedRoute) {
    logDebug(
      `[Middleware] Não autenticado, redirecionando ${pathname} -> /sign-in`
    );
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  // Se está autenticado e tenta acessar rota de auth ou root -> redirecionar para /home
  if (isAuthenticated && (isAuthRoute || pathname === "/")) {
    logDebug(`[Middleware] Autenticado, redirecionando ${pathname} -> /home`);
    return NextResponse.redirect(new URL("/home", request.url));
  }

  // Continuar normalmente
  const response = NextResponse.next();

  // Adicionar IP do cliente para logs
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
