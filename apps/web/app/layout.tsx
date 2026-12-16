import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { ApolloAppProvider } from "@/lib/apollo";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VerifyFlow — Payments dashboard demo",
  description:
    "A public fintech dashboard demo: Next.js, GraphQL, passkey auth, and automated browser verification in CI.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        <ApolloAppProvider>
          <AppShell>{children}</AppShell>
        </ApolloAppProvider>
      </body>
    </html>
  );
}
