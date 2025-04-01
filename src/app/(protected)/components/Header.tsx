"use client";

import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { LuMoon } from "react-icons/lu";
import dynamic from "next/dynamic";

// Importação dinâmica do componente de notificações para evitar problemas de hidratação
const NotificationsDropdown = dynamic(
  () =>
    import("./notifications-dropdown").then((mod) => mod.NotificationsDropdown),
  {
    ssr: false,
    loading: () => (
      <Button variant="outline" className="flex items-center gap-2">
        <div className="h-5 w-5 animate-pulse bg-muted rounded" />
        <p className="max-sm:hidden">Notificações</p>
      </Button>
    ),
  }
);

export default function Header() {
  return (
    <header className="w-full">
      <div className="flex items-center justify-between w-full border-b-2 shadow-md px-2 py-1">
        <div className="flex items-center">
          <SidebarTrigger className="py-5 px-5" variant="outline" />
        </div>
        <div className="flex gap-1">
          <Button variant="outline">
            <LuMoon /> <p className="max-sm:hidden">Tema</p>
          </Button>
          <NotificationsDropdown />
        </div>
      </div>
    </header>
  );
}
