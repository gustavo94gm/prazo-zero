import { Inter } from "next/font/google";
import "./globals.css";
import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import Script from "next/script";
import ReactQueryProvider from "@/providers/ReactQueryProvider";
import { WebSocketProvider } from "@/providers/WebSocketProvider";
import RealtimeProvider from "@/providers/RealtimeProvider";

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
      <head>
        <Script
          src="https://cloud.umami.is/script.js"
          data-website-id="c12617fe-5108-4391-9e7e-4cc62a0058a7"
          strategy="afterInteractive"
        />
      </head>
      <body className={inter.className}>
        <ReactQueryProvider>
          <WebSocketProvider>
            <RealtimeProvider>
              {children}
            </RealtimeProvider>
          </WebSocketProvider>
        </ReactQueryProvider>
        <Toaster />
      </body>
    </html>
  );
}
