"use client";

import * as React from "react";
import { LuMenu, LuPanelLeft, LuSearch } from "react-icons/lu";
import { useSidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";

// Dynamically import components that cause hydration issues
const ModeToggle = dynamic(() => import("@/components/mode-toggle").then(mod => ({ default: mod.ModeToggle })), {
  ssr: false,
  loading: () => (
    <Button variant="outline" size="icon" className="text-muted-foreground">
      <div className="h-[1.2rem] w-[1.2rem]" />
      <span className="sr-only">Alternar tema</span>
    </Button>
  )
});

const NotificationsDropdown = dynamic(() => import("@/app/(protected)/components/notifications-dropdown"), {
  ssr: false,
  loading: () => (
    <Button variant="outline" className="flex items-center gap-2">
      <div className="h-5 w-5" />
      <p className="max-sm:hidden">Notificações</p>
    </Button>
  )
});

export function AppNavbar() {
  const { state, toggleSidebar, setOpenMobile } = useSidebar();

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-background px-2 lg:h-[60px]">
      <Button
        variant="outline"
        size="icon"
        className={cn("md:hidden")}
        onClick={() => setOpenMobile(true)}
      >
        <LuMenu className="h-5 w-5" />
        <span className="sr-only">Abrir menu</span>
      </Button>

      <Button
        variant="outline"
        className={cn("hidden md:flex items-center gap-2")}
        onClick={toggleSidebar}
      >
        <LuPanelLeft
          className={cn(
            "h-5 w-5 transition-transform",
            state === "collapsed" && "rotate-180"
          )}
        />
        <span className="text-sm font-medium">
          {state === "collapsed" ? "Abrir menu" : "Minimizar menu"}
        </span>
        <span className="sr-only">Alternar sidebar</span>
      </Button>

      <div className="flex items-center gap-2 ml-auto">
        <form>
          <div className="relative">
            <LuSearch className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Pesquisar..."
              className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[300px]"
            />
          </div>
        </form>
        <ModeToggle />
        <NotificationsDropdown />
      </div>
    </header>
  );
}
