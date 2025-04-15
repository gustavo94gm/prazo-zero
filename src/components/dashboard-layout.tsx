"use client";

import { useState } from "react";
import { Navbar } from "@/components/navbar";
import { AppSidebar } from "@/app/(protected)/components/app-sidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/providers/theme-provider";

interface DashboardLayoutProps {
  children: React.ReactNode;
  user: {
    name: string | null;
    email: string | null;
    avatar_url: string | null;
  };
}

export function DashboardLayout({ children, user }: DashboardLayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <div className="min-h-screen bg-background">
        <SidebarProvider>
          <AppSidebar user={user} />
          <SidebarInset>
            <Navbar
              user={user}
              onMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            />
            <main className="flex-1 p-4 md:p-6">{children}</main>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </ThemeProvider>
  );
}
