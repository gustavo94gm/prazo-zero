import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { AppNavbar } from "./app-navbar";

export async function AppNavbarContainer() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return null;
  }

  // O usuário está autenticado, mas não precisamos passar dados para a navbar
  return <AppNavbar />;
}
