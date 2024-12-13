"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { LuPackage, LuCalendar, LuUsers, LuSettings, LuHelpCircle, LuHome, LuMenu } from "react-icons/lu";

const items = [
  {
    title: "Página Inicial",
    url: "/home",
    icon: LuHome,
  },
  {
    title: "Controle de Validade",
    url: "/controle",
    icon: LuPackage,
  },
  {
    title: "Calendário",
    url: "/calendar",
    icon: LuCalendar,
  },
  {
    title: "Usuários",
    url: "/users",
    icon: LuUsers,
  },
  {
    title: "Configurações",
    url: "/settings",
    icon: LuSettings,
  },
  {
    title: "Suporte",
    url: "/suporte",
    icon: LuHelpCircle,
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar className="border-r">
      <SidebarHeader className="border-b px-2 py-4">
        <div className="flex items-center justify-between px-4">
          <h2 className="text-lg font-semibold tracking-tight">Prazo Zero</h2>
          <SidebarTrigger>
            <Button variant="ghost" size="icon" className="h-6 w-6 p-0">
              <LuMenu className="h-4 w-4" />
              <span className="sr-only">Toggle sidebar</span>
            </Button>
          </SidebarTrigger>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {items.map((item) => {
            const isActive = pathname === item.url;
            return (
              <SidebarMenuItem key={item.title}>
                <Link 
                  href={item.url} 
                  className={cn(
                    "flex items-center gap-3 w-full p-2 rounded-md hover:bg-accent/50 transition-colors",
                    isActive && "bg-accent text-accent-foreground"
                  )}
                >
                  <item.icon className="h-4 w-2" />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="border-t p-4">
        <p className="text-sm text-muted-foreground">
          © 2024 Prazo Zero. Todos os direitos reservados.
        </p>
      </SidebarFooter>
    </Sidebar>
  );
}
