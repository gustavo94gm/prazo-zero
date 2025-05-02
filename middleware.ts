import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const res = NextResponse.next();

  // Função utilitária para logs condicionais (apenas em desenvolvimento)
  const logDebug = (message: string) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(message);
    }
  };

  // Log de entrada do middleware para debug
  logDebug(`[Middleware] INÍCIO: Processando requisição para ${request.nextUrl.pathname}`);

  // Configuração robusta do cliente Supabase
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get: (name) => request.cookies.get(name)?.value,
        set: (name, value, options) => {
          res.cookies.set({ name, value, ...options });
        },
        remove: (name, options) => {
          res.cookies.set({ name, value: "", ...options });
        },
      },
    }
  );

  // Enriquecer data de cabeçalho com IP do cliente
  const clientIp = request.headers.get('x-forwarded-for')?.split(',')[0] || '';
  res.headers.set('x-client-ip', clientIp);
  // Armazenar IP do cliente em cookie para leitura posterior
  res.cookies.set({ name: 'client-ip', value: clientIp, httpOnly: true, path: '/' });

  try {
    // Verificação mais rigorosa da sessão
    // Primeiro, obtemos a sessão dos cookies
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) {
      logDebug(`[Middleware] Erro ao obter sessão: ${sessionError.message}`);
    }
    
    // Se temos uma sessão, verificamos a autenticidade com getUser()
    let authenticatedUser = null;
    if (session) {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) {
        logDebug(`[Middleware] Erro ao verificar autenticidade do usuário: ${userError.message}`);
      } else {
        authenticatedUser = userData.user;
        logDebug(`[Middleware] Usuário autenticado verificado: ${authenticatedUser.id}`);
      }
    }

    // Definir rotas de autenticação explicitamente
    const authRoutes = [
      "/sign-in", 
      "/sign-up", 
      "/check-email", 
      "/auth/callback",
      "/"
    ];
    
    // Registrar o caminho atual para debugging com detalhes da sessão
    logDebug(`[Middleware] Verificando rota: ${request.nextUrl.pathname}`);
    logDebug(`[Middleware] Status de autenticação: ${authenticatedUser ? 'Autenticado' : 'Não autenticado'}`);
    if (authenticatedUser) {
      logDebug(`[Middleware] ID do usuário verificado: ${authenticatedUser.id}`);
    }
    
    // Se não há usuário autenticado e está tentando acessar rotas protegidas
    if (!authenticatedUser) {
      if (
        request.nextUrl.pathname.startsWith("/protected") || 
        request.nextUrl.pathname.startsWith("/home")
      ) {
        logDebug(`[Middleware] Usuário não autenticado tentando acessar: ${request.nextUrl.pathname}`);
        return NextResponse.redirect(new URL("/sign-in", request.url));
      }
    } 
    // Se há usuário autenticado e está tentando acessar páginas de autenticação
    else if (authenticatedUser) {
      // Para rotas de autenticação, usamos a mesma abordagem que usamos para rotas protegidas
      // Verificando não só se o caminho está exatamente em authRoutes, mas também se começa com certas strings
      if (
        authRoutes.includes(request.nextUrl.pathname) ||
        request.nextUrl.pathname === "/sign-in" ||
        request.nextUrl.pathname === "/sign-up" ||
        request.nextUrl.pathname === "/check-email" ||
        request.nextUrl.pathname === "/"
      ) {
        logDebug(`[Middleware] Usuário autenticado tentando acessar rota de autenticação: ${request.nextUrl.pathname}`);
        logDebug(`[Middleware] Redirecionando para /home`);
        return NextResponse.redirect(new URL("/home", request.url));
      }
    }

    // Log de saída do middleware para debug
    logDebug(`[Middleware] FIM: Processamento concluído para ${request.nextUrl.pathname}`);
    return res;
  } catch (error) {
    console.error("[Middleware] Erro na verificação de autenticação:", error);
    // Em caso de erro, permitir o acesso, mas registrar o problema
    return res;
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - .bien-* (Bun's static files)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.bien-*).*)"],
};
