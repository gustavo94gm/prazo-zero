import { Inter } from "next/font/google";
import "./globals.css";
import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import ReactQueryProvider from "@/providers/ReactQueryProvider";
import { Analytics } from "@vercel/analytics/next";
import ClientRealtimeProvider from "@/providers/ClientRealtimeProvider";
import { SupabaseProvider } from '@/providers/SupabaseProvider';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Prazo-zero",
  description: "Controle e gerenciamento da validade de produtos",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        <ReactQueryProvider>
          <ClientRealtimeProvider>
            <SupabaseProvider>
              {children}
              <Analytics />
            </SupabaseProvider>
          </ClientRealtimeProvider>
        </ReactQueryProvider>
        <Toaster />
      </body>
    </html>
  );
}
