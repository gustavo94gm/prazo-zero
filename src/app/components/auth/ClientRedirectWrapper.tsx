"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/hooks/useAuth";

/**
 * Componente que verifica a autenticação no lado do cliente
 * e redireciona se necessário. Útil como fallback caso o middleware falhe.
 */
export default function ClientRedirectWrapper({
  children,
  protectedRoute = false,
}: {
  children: React.ReactNode;
  protectedRoute?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    // Aguardar o hook de autenticação carregar
    if (authLoading) {
      return;
    }

    const isAuthenticated = !!user;

    // Log para debug
    if (process.env.NODE_ENV === "development") {
      console.log(
        `[ClientRedirectWrapper] Verificação: ${isAuthenticated ? "Autenticado" : "Não autenticado"}`
      );
      console.log(
        `[ClientRedirectWrapper] Rota: ${window.location.pathname} | Protegida: ${protectedRoute}`
      );
    }

    // Lógica de redirecionamento:
    // 1. Se é rota protegida e usuário não está autenticado -> redirecionar para login
    if (protectedRoute && !isAuthenticated) {
      console.log("[ClientRedirectWrapper] Redirecionando para /sign-in");
      router.push("/sign-in");
      return;
    }

    // 2. Se não é rota protegida (rota de auth) e usuário está autenticado -> redirecionar para home
    if (!protectedRoute && isAuthenticated) {
      console.log("[ClientRedirectWrapper] Redirecionando para /home");
      router.push("/home");
      return;
    }

    // Se chegou aqui, não precisa de redirecionamento
    setLoading(false);
  }, [authLoading, user, router, protectedRoute]);

  if (loading || authLoading) {
    // Placeholder enquanto verifica a autenticação
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return <>{children}</>;
}
