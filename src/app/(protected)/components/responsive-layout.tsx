"use client";

import { useSidebar } from "@/components/ui/sidebar";
import { ReactNode } from "react";

export function ResponsiveLayout({ children }: { children: ReactNode }) {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  return (
    <div className="flex min-h-screen w-full">
      <div
        className={`flex-1 flex flex-col w-full transition-all duration-200 ${
          isCollapsed ? "w-24" : "w-[10rem]"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
