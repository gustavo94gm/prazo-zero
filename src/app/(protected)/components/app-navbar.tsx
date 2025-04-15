"use client";

import * as React from "react";
import { LuMenu, LuPanelLeft, LuSearch, LuX } from "react-icons/lu";
import { useSidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ModeToggle } from "@/components/mode-toggle";
import NotificationsDropdown from "@/app/(protected)/components/notifications-dropdown";

interface User {
  name: string | null;
  email: string | null;
  avatar_url: string | null;
}

interface AppNavbarProps {
  user: User;
}

export function AppNavbar({ user }: AppNavbarProps) {
  const { state, toggleSidebar, isMobile, openMobile, setOpenMobile } =
    useSidebar();

  const userInitials = React.useMemo(() => {
    if (user.name) {
      return user.name
        .split(" ")
        .map((name) => name[0])
        .join("")
        .toUpperCase()
        .substring(0, 2);
    }

    return user.email ? user.email[0].toUpperCase() : "U";
  }, [user.name, user.email]);

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:h-[60px] lg:px-6">
      <Button
        variant="ghost"
        size="icon"
        className={cn("md:hidden")}
        onClick={() => setOpenMobile(true)}
      >
        <LuMenu className="h-5 w-5" />
        <span className="sr-only">Abrir menu</span>
      </Button>

      <Button
        variant="ghost"
        size="icon"
        className={cn("hidden md:flex")}
        onClick={toggleSidebar}
      >
        <LuPanelLeft
          className={cn(
            "h-5 w-5 transition-transform",
            state === "collapsed" && "rotate-180"
          )}
        />
        <span className="sr-only">Alternar sidebar</span>
      </Button>

      <div className="flex-1">
        <form>
          <div className="relative">
            <LuSearch className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Pesquisar..."
              className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[300px]"
            />
          </div>
        </form>
      </div>

      <div className="flex items-center gap-2">
        <ModeToggle />
        <NotificationsDropdown />
      </div>
    </header>
  );
}
