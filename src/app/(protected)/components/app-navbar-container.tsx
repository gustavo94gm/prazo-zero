import { createClient } from "@/app/lib/supabase/server";
import { AppNavbar } from "./app-navbar";

export async function AppNavbarContainer() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  // O usuário está autenticado, mas não precisamos passar dados para a navbar
  return <AppNavbar />;
}
