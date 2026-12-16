import Link from "next/link";
import { Badge, Card, tokens } from "@verifyflow/ui";

const ARCHITECTURE_SPECS = [
  { label: "AUTHENTICATION", value: "WebAuthn FIDO2" },
  { label: "SESSION", value: "HttpOnly Cookie" },
  { label: "TRANSFER GUARD", value: "Passkey Step-Up" },
  { label: "CI QUALITY GATE", value: "Playwright + axe-core AA" },
] as const;

export default function HomePage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: tokens.space.xl }}>
      <section style={{ display: "flex", flexDirection: "column", gap: tokens.space.md }}>
        <div>
          <Badge tone="neutral">Seeded Demo</Badge>
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: "2.25rem",
            fontWeight: 700,
            letterSpacing: "-0.03em",
            lineHeight: 1.15,
            color: tokens.color.foreground,
          }}
        >
          VerifyFlow
        </h1>
        <p
          style={{
            margin: 0,
            color: tokens.color.muted,
            maxWidth: "64ch",
            fontSize: "1rem",
            lineHeight: 1.6,
          }}
        >
          A public payments dashboard demo built as a{" "}
          <span className="vf-mono" style={{ color: tokens.color.secondary, fontSize: "0.9375rem" }}>
            pnpm/Turborepo
          </span>{" "}
          monorepo: Next.js App Router, GraphQL Yoga API, shared design system, WebAuthn passkey
          authentication with step-up confirmation, and automated browser verification.
        </p>

        <div style={{ display: "flex", gap: tokens.space.sm, flexWrap: "wrap", paddingTop: "4px" }}>
          <Link href="/login" data-testid="home-login-link" className="vf-btn-link-primary">
            Go to Passkey Login
          </Link>
          <Link
            href="/dashboard"
            data-testid="home-dashboard-link"
            className="vf-btn-link-secondary"
          >
            Open Dashboard
          </Link>
        </div>
      </section>

      <div className="vf-two-col">
        <Card title="1. Passkey Authentication">
          <p
            style={{
              marginTop: 0,
              marginBottom: tokens.space.md,
              color: tokens.color.muted,
              fontSize: "0.9375rem",
            }}
          >
            Register your own WebAuthn passkey for the seeded demo account (
            <span className="vf-mono" style={{ color: tokens.color.secondary, fontSize: "0.875rem" }}>
              demo@verifyflow.dev
            </span>
            ) and start an HttpOnly session.
          </p>
          <Link
            href="/login"
            style={{ fontSize: "0.875rem", fontWeight: 500, color: tokens.color.foreground }}
          >
            Go to Passkey Login &rarr;
          </Link>
        </Card>

        <Card title="2. Balances & Transfers">
          <p
            style={{
              marginTop: 0,
              marginBottom: tokens.space.md,
              color: tokens.color.muted,
              fontSize: "0.9375rem",
            }}
          >
            Inspect seeded USD accounts, saved beneficiaries, and execute step-up verified
            transfers.
          </p>
          <Link
            href="/dashboard"
            style={{ fontSize: "0.875rem", fontWeight: 500, color: tokens.color.foreground }}
          >
            Open Dashboard &rarr;
          </Link>
        </Card>
      </div>

      <section aria-label="System architecture specifications" className="vf-spec-grid">
        {ARCHITECTURE_SPECS.map((spec) => (
          <div key={spec.label} className="vf-spec-cell">
            <div
              style={{
                fontSize: "0.6875rem",
                fontWeight: 600,
                letterSpacing: "0.06em",
                color: tokens.color.muted,
                marginBottom: "6px",
              }}
            >
              {spec.label}
            </div>
            <div
              className="vf-mono"
              style={{
                fontSize: "0.8125rem",
                fontWeight: 500,
                color: tokens.color.foreground,
              }}
            >
              {spec.value}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
