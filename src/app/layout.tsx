import { Inter } from "next/font/google";
import "./globals.css";
import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import ReactQueryProvider from "@/providers/ReactQueryProvider";
import { Analytics } from "@vercel/analytics/next";
import dynamic from 'next/dynamic';

const RealtimeProvider = dynamic(
  () => import('@/providers/RealtimeProvider'),
  { ssr: false }
);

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
          <RealtimeProvider>
            {children}
            <Analytics />
          </RealtimeProvider>
        </ReactQueryProvider>
        <Toaster />
      </body>
    </html>
  );
}
