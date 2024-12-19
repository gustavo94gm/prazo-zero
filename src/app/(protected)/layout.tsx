import { redirect } from "next/navigation";
import { createClient } from "@/app/lib/supabase/server";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./components/app-sidebar";
import Header from "./components/Header";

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

  return (
    <SidebarProvider>
      <AppSidebar />
      <div className="flex min-h-screen w-full">
        <div className="flex-1 flex flex-col w-full">
          <Header />
          <main className="flex-1 p-6 transition-all duration-200">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
