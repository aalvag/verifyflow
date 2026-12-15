import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { tokens } from "@verifyflow/ui";
import { ApolloAppProvider } from "@/lib/apollo";
import "./globals.css";

export const metadata: Metadata = {
  title: "VerifyFlow — Payments dashboard demo",
  description:
    "A public fintech dashboard demo: Next.js, GraphQL, passkey auth, and automated browser verification in CI.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ApolloAppProvider>
          <header
            style={{
              borderBottom: `1px solid ${tokens.color.muted}`,
              padding: `${tokens.space.md} ${tokens.space.lg}`,
            }}
          >
            <div
              style={{
                maxWidth: "960px",
                margin: "0 auto",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: tokens.space.md,
                flexWrap: "wrap",
              }}
            >
              <Link
                href="/"
                style={{
                  fontWeight: 700,
                  fontSize: "1.125rem",
                  textDecoration: "none",
                  color: tokens.color.foreground,
                }}
              >
                VerifyFlow
              </Link>
              <nav aria-label="Primary navigation" style={{ display: "flex", gap: tokens.space.md }}>
                <Link href="/dashboard">Dashboard</Link>
                <Link href="/transfers/new">New Transfer</Link>
                <Link href="/login">Passkey Login</Link>
              </nav>
            </div>
          </header>
          <main
            style={{
              maxWidth: "960px",
              margin: "0 auto",
              padding: `${tokens.space.xl} ${tokens.space.lg}`,
            }}
          >
            {children}
          </main>
        </ApolloAppProvider>
      </body>
    </html>
  );
}
