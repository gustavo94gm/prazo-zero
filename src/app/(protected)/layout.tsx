import { redirect } from "next/navigation";
import { createClient } from "@/app/lib/supabase/server";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebarContainer } from "./components/app-sidebar-container";
import Header from "./components/Header";
import { getProdutos } from "@/services/produtos";
import { QueryClient, dehydrate } from "@tanstack/react-query";
import { ReactQueryProvider } from "@/components/providers/react-query-provider";
import { Suspense } from "react";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/sign-in");
  }

  // Pré-carrega os dados dos produtos no servidor
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: ['produtos'],
    queryFn: getProdutos,
  });

  return (
    <ReactQueryProvider dehydratedState={dehydrate(queryClient)}>
      <SidebarProvider>
        <AppSidebarContainer />
        <div className="flex min-h-screen w-full">
          <div className="flex-1 flex flex-col w-full">
            <Suspense fallback={null}>
              <Header />
            </Suspense>
            <main className="flex-1 p-6 transition-all duration-200">
              {children}
            </main>
          </div>
        </div>
      </SidebarProvider>
    </ReactQueryProvider>
  );
}
