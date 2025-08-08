import { getAuthServiceSession } from "@/lib/auth-service";
import { AppSidebar } from "./app-sidebar";

export async function AppSidebarContainer() {
  const session = await getAuthServiceSession();

  if (!session?.user) {
    return null;
  }

  const user = session.user;
  const userData = {
    name: user.name || user.email?.split("@")[0] || "Usuário",
    email: user.email || null,
    avatar_url: user.image || null,
  };

  return <AppSidebar user={userData} />;
}
