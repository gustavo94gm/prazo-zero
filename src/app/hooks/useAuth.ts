import { useSession } from "@/lib/auth-client";

export function useAuth() {
  const { data: session, isPending, error } = useSession();

  const user = session?.user ?? null;
  const loading = isPending;

  // Log para depuração
  console.log("[useAuth] Better Auth status:", {
    user: user ? "Autenticado" : "Não autenticado",
    loading,
    error,
  });

  return { user, loading, error };
}
