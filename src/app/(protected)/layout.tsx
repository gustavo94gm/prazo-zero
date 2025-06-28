import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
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
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    console.log(
      "[ProtectedLayout] Usuário não autenticado, redirecionando para /sign-in"
    );
    redirect("/sign-in");
  }

  console.log(`[ProtectedLayout] Usuário autenticado: ${session.user.id}`);

  return (
    <ReactQueryProvider>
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
