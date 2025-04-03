"use client";

import { ReactNode } from "react";
import { TurnstileProvider } from "@/app/providers/TurnstileProvider";
import { Toaster } from "react-hot-toast";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <TurnstileProvider>
      {children}
      <Toaster position="top-right" />
    </TurnstileProvider>
  );
}
