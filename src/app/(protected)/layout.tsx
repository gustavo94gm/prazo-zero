import { redirect } from "next/navigation";
import { createClient } from "@/app/lib/supabase/server";
import { getProdutos } from "@/services/produtos";
import { QueryClient, dehydrate } from "@tanstack/react-query";
import { ReactQueryProvider } from "@/components/providers/react-query-provider";
import { AppSidebarContainer } from "./components/app-sidebar-container";
import { AppNavbarContainer } from "./components/app-navbar-container";
import { SidebarProvider } from "@/components/ui/sidebar";
import ClientRedirectWrapper from "@/app/components/auth/ClientRedirectWrapper";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  
  const {
    data: { session },
  } = await supabase.auth.getSession();
  
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();
  
  if (!session || !user) {
    console.log('[ProtectedLayout] Usuário não autenticado, redirecionando para /sign-in');
    redirect("/sign-in");
  }
  
  if (userError) {
    console.error('[ProtectedLayout] Erro ao verificar usuário:', userError);
    redirect("/sign-in");
  }

  console.log(`[ProtectedLayout] Usuário autenticado: ${user.id}`);

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: ["produtos"],
    queryFn: getProdutos,
  });

  return (
    <ReactQueryProvider dehydratedState={dehydrate(queryClient)}>
      <ClientRedirectWrapper protectedRoute={true}>
        <SidebarProvider>
          <div className="flex min-h-svh w-full overflow-hidden">
            <AppSidebarContainer />
            <div className="flex flex-1 flex-col overflow-hidden">
              <AppNavbarContainer />
              <main className="flex-1 overflow-y-auto p-6 transition-all duration-200">
                {children}
              </main>
            </div>
          </div>
        </SidebarProvider>
      </ClientRedirectWrapper>
    </ReactQueryProvider>
  );
}
