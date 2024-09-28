import "./globals.css";
import 'primereact/resources/themes/lara-light-green/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import { PrimeReactProvider } from 'primereact/api';
import type { Metadata } from "next";
import { Roboto } from 'next/font/google'
import {
  ClerkProvider,
  SignInButton,
  SignedIn,
  SignedOut,
  UserButton
} from '@clerk/nextjs';
import { dark, neobrutalism, shadesOfPurple } from '@clerk/themes'

const roboto = Roboto({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: "Prazo-zero",
  description: "Controle de valide de produtos em mercados.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: [neobrutalism],
        variables: { colorPrimary: '#10b981' },
        signIn: {
          variables: { colorPrimary: '#10b981' },
        },
      }}
    >
      <PrimeReactProvider>
        <html lang="pt-br">
          <body>
            {children}
          </body>
        </html>
      </PrimeReactProvider>
    </ClerkProvider>
  );
}
