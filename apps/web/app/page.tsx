import Link from "next/link";
import { Badge, Card, tokens } from "@verifyflow/ui";

export default function HomePage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: tokens.space.lg }}>
      <section style={{ display: "flex", flexDirection: "column", gap: tokens.space.sm }}>
        <div style={{ display: "flex", alignItems: "center", gap: tokens.space.sm, flexWrap: "wrap" }}>
          <h1 style={{ margin: 0, fontSize: "2rem" }}>VerifyFlow</h1>
          <Badge tone="accent">Seeded Demo</Badge>
        </div>
        <p style={{ margin: 0, color: tokens.color.muted, maxWidth: "65ch" }}>
          A public payments dashboard demo built as a pnpm/Turborepo monorepo: Next.js App Router,
          GraphQL Yoga API, shared design system, WebAuthn passkey authentication with step-up
          confirmation, and automated browser verification (Phase 4).
        </p>
      </section>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: tokens.space.md,
        }}
      >
        <Card title="1. Passkey Authentication">
          <p style={{ marginTop: 0, color: tokens.color.muted }}>
            Register your own WebAuthn passkey for the seeded demo account (demo@verifyflow.dev) and
            start an HttpOnly session.
          </p>
          <Link href="/login" data-testid="home-login-link">
            Go to Passkey Login
          </Link>
        </Card>

        <Card title="2. Balances & Transfers">
          <p style={{ marginTop: 0, color: tokens.color.muted }}>
            Inspect seeded USD accounts, saved beneficiaries, and execute step-up verified
            transfers.
          </p>
          <Link href="/dashboard" data-testid="home-dashboard-link">
            Open Dashboard
          </Link>
        </Card>
      </div>
    </div>
  );
}
