"use client";

import { ReactNode } from "react";
import { TurnstileProvider } from "@/app/providers/TurnstileProvider";
import { Toaster } from "react-hot-toast";
import ClientRedirectWrapper from "@/app/components/auth/ClientRedirectWrapper";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <TurnstileProvider>
      <ClientRedirectWrapper protectedRoute={false}>
        {children}
      </ClientRedirectWrapper>
      <Toaster position="top-right" />
    </TurnstileProvider>
  );
}
