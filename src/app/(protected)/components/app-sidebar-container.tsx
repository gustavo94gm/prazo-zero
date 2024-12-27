import { createClient } from "@/app/lib/supabase/server"
import { AppSidebar } from "./app-sidebar"

export async function AppSidebarContainer() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const userData = {
    name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Usuário',
    email: user.email || null,
    avatar_url: user.user_metadata?.avatar_url || null,
  }

  return <AppSidebar user={userData} />
} 