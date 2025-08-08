import { getAuthServiceSession } from "@/lib/auth-service";
import { AppNavbar } from "./app-navbar";

export async function AppNavbarContainer() {
  const session = await getAuthServiceSession();

  if (!session?.user) {
    return null;
  }

  return <AppNavbar />;
}
