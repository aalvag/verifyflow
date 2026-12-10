import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "VerifyFlow — Payments dashboard demo",
  description:
    "A public fintech dashboard demo: Next.js, GraphQL, passkey auth, and automated browser verification in CI.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
