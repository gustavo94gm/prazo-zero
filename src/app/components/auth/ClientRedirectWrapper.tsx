"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/app/lib/supabase/client";
import { useRouter } from "next/navigation";

/**
 * Componente que verifica a autenticação no lado do cliente
 * e redireciona se necessário. Útil quando o middleware falha.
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
  const [, setAuthenticated] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      try {
        const supabase = createClient();

        // Usando getUser para verificar autenticação de forma segura
        const {
          data: { user },
        } = await supabase.auth.getUser();

        const isAuthenticated = !!user;
        setAuthenticated(isAuthenticated);

        // Registrar no console para debug
        console.log(
          `[ClientRedirectWrapper] Verificação de autenticação: ${isAuthenticated ? "Autenticado" : "Não autenticado"}`
        );
        console.log(
          `[ClientRedirectWrapper] Rota atual: ${window.location.pathname}`
        );
        console.log(
          `[ClientRedirectWrapper] É rota protegida? ${protectedRoute}`
        );

        // Lógica de redirecionamento:
        // 1. Se é rota protegida e usuário não está autenticado -> redirecionar para login
        if (protectedRoute && !isAuthenticated) {
          console.log(
            "[ClientRedirectWrapper] Redirecionando para /sign-in (usuário não autenticado em rota protegida)"
          );
          router.push("/sign-in");
          return;
        }

        // 2. Se não é rota protegida (ou seja, é rota de autenticação) e usuário está autenticado -> redirecionar para home
        if (!protectedRoute && isAuthenticated) {
          console.log(
            "[ClientRedirectWrapper] Redirecionando para /home (usuário autenticado em rota de autenticação)"
          );
          router.push("/home");
          return;
        }

        // Se chegou aqui, não precisa de redirecionamento
        setLoading(false);
      } catch (e) {
        console.error(
          "[ClientRedirectWrapper] Erro na verificação de autenticação:",
          e
        );
        setLoading(false);
      }
    }

    checkAuth();
  }, [router, protectedRoute]);

  if (loading) {
    // Um placeholder simples enquanto verifica a autenticação
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return <>{children}</>;
}
