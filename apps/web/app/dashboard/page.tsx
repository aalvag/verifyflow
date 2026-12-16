"use client";

import { gql } from "@apollo/client";
import { useMutation, useQuery } from "@apollo/client/react";
import { Badge, Button, Card, tokens } from "@verifyflow/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ACCOUNT_FIELDS_FRAGMENT, formatCents } from "@/lib/apollo";

const DASHBOARD_QUERY = gql`
  ${ACCOUNT_FIELDS_FRAGMENT}
  query DashboardData {
    me {
      id
      email
      displayName
    }
    accounts {
      ...AccountFields
    }
    beneficiaries {
      id
      name
      accountLabel
      currency
    }
    transfers {
      id
      beneficiaryName
      amountCents
      currency
      reference
      status
      createdAt
    }
  }
`;

const LOGOUT_MUTATION = gql`
  mutation Logout {
    logout
  }
`;

interface DashboardData {
  me: { id: string; email: string; displayName: string } | null;
  accounts: Array<{
    id: string;
    name: string;
    maskedNumber: string;
    currency: string;
    balanceCents: number;
  }>;
  beneficiaries: Array<{
    id: string;
    name: string;
    accountLabel: string;
    currency: string;
  }>;
  transfers: Array<{
    id: string;
    beneficiaryName: string;
    amountCents: number;
    currency: string;
    reference: string;
    status: string;
    createdAt: string;
  }>;
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit" }).format(date);
}

export default function DashboardPage() {
  const router = useRouter();
  const { data, loading, error, client } = useQuery<DashboardData>(DASHBOARD_QUERY, {
    fetchPolicy: "cache-and-network",
  });
  const [logout, { loading: loggingOut }] = useMutation(LOGOUT_MUTATION);

  async function handleLogout() {
    await logout();
    await client.clearStore();
    router.push("/login");
  }

  if (loading && !data) {
    return (
      <div aria-live="polite" data-testid="dashboard-loading">
        <h1 style={{ marginTop: 0, fontSize: "1.5rem", fontWeight: 700 }}>Overview</h1>
        <p style={{ color: tokens.color.muted }}>Loading accounts and transfers...</p>
      </div>
    );
  }

  if (error || !data?.me) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: tokens.space.md, maxWidth: "520px" }}>
        <h1 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 700 }}>Overview</h1>
        <Card title="Sign in required">
          <p style={{ marginTop: 0, color: tokens.color.muted, fontSize: "0.9375rem" }}>
            Please register or sign in with a passkey to view seeded balances and execute
            transfers.
          </p>
          <Link href="/login" data-testid="dashboard-login-link" className="vf-btn-link-primary">
            Go to Passkey Login
          </Link>
        </Card>
      </div>
    );
  }

  const totalCents = data.accounts.reduce((sum, acc) => sum + acc.balanceCents, 0);
  const formattedTotal = formatCents(totalCents, "USD");
  const [totalWhole, totalFraction] = formattedTotal.split(".");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: tokens.space.xl }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: tokens.space.md,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: "1.5rem",
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: tokens.color.foreground,
            }}
          >
            Overview
          </h1>
          <p
            style={{ margin: "2px 0 0", color: tokens.color.muted, fontSize: "0.875rem" }}
            data-testid="dashboard-user-email"
          >
            Signed in as {data.me.email}
          </p>
        </div>

        <div style={{ display: "flex", gap: tokens.space.sm, alignItems: "center" }}>
          <Link href="/transfers/new" data-testid="new-transfer-link" className="vf-btn-link-primary">
            New transfer
          </Link>
          <Button
            variant="secondary"
            onClick={handleLogout}
            isLoading={loggingOut}
            data-testid="logout-btn"
          >
            Sign out
          </Button>
        </div>
      </div>

      <section aria-label="Total liquidity">
        <div
          style={{
            fontSize: "0.75rem",
            fontWeight: 500,
            color: tokens.color.muted,
            marginBottom: "4px",
          }}
        >
          Total Liquidity
        </div>
        <div
          className="vf-tabular"
          style={{
            fontSize: "2rem",
            fontWeight: 700,
            letterSpacing: "-0.03em",
            lineHeight: 1.15,
            color: tokens.color.foreground,
          }}
        >
          {totalWhole}
          {totalFraction ? (
            <span style={{ color: tokens.color.muted, fontWeight: 500 }}>.{totalFraction}</span>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="accounts-heading">
        <h2
          id="accounts-heading"
          style={{
            fontSize: "0.8125rem",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            color: tokens.color.muted,
            marginTop: 0,
            marginBottom: tokens.space.md,
          }}
        >
          Accounts
        </h2>
        <div className="vf-two-col">
          {data.accounts.map((account) => (
            <Card key={account.id} data-testid={`account-card-${account.id}`}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: tokens.space.sm,
                  marginBottom: tokens.space.md,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.9375rem", color: tokens.color.foreground }}>
                    {account.name}
                  </div>
                  <div
                    className="vf-mono"
                    style={{ marginTop: "2px", color: tokens.color.muted, fontSize: "0.8125rem" }}
                  >
                    {account.maskedNumber}
                  </div>
                </div>
                <Badge tone="neutral">{account.currency}</Badge>
              </div>
              <p
                className="vf-tabular"
                style={{
                  margin: 0,
                  fontSize: "1.5rem",
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                  color: tokens.color.foreground,
                }}
                data-testid={`account-balance-${account.id}`}
              >
                {formatCents(account.balanceCents, account.currency)}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <div className="vf-dashboard-grid">
        <Card title="Recent Transfers" noPadding>
          <div className="vf-table-wrap">
            <table className="vf-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Beneficiary</th>
                  <th scope="col">Transfer ID</th>
                  <th scope="col">Status</th>
                  <th scope="col" style={{ textAlign: "right" }}>
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody data-testid="transfers-list">
                {data.transfers.map((tx) => (
                  <tr key={tx.id}>
                    <td style={{ color: tokens.color.muted, whiteSpace: "nowrap" }}>
                      {formatShortDate(tx.createdAt)}
                    </td>
                    <td>
                      <div style={{ fontWeight: 500, color: tokens.color.foreground }}>
                        {tx.beneficiaryName}
                      </div>
                      <div style={{ fontSize: "0.8125rem", color: tokens.color.muted }}>
                        {tx.reference}
                      </div>
                    </td>
                    <td
                      className="vf-mono"
                      style={{ fontSize: "0.8125rem", color: tokens.color.muted, whiteSpace: "nowrap" }}
                    >
                      {tx.id}
                    </td>
                    <td>
                      <Badge tone={tx.status === "COMPLETED" ? "success" : "neutral"}>
                        {tx.status}
                      </Badge>
                    </td>
                    <td
                      className="vf-tabular"
                      style={{
                        textAlign: "right",
                        fontWeight: 600,
                        color: tokens.color.foreground,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {formatCents(tx.amountCents, tx.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Saved Beneficiaries" noPadding>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {data.beneficiaries.map((ben, index) => (
              <li
                key={ben.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: tokens.space.sm,
                  padding: "14px 20px",
                  borderBottom:
                    index === data.beneficiaries.length - 1
                      ? "none"
                      : `1px solid ${tokens.color.border}`,
                }}
              >
                <div>
                  <div style={{ fontWeight: 500, fontSize: "0.875rem", color: tokens.color.foreground }}>
                    {ben.name}
                  </div>
                  <div
                    className="vf-mono"
                    style={{ fontSize: "0.75rem", color: tokens.color.muted, marginTop: "2px" }}
                  >
                    {ben.accountLabel}
                  </div>
                </div>
                <Link
                  href="/transfers/new"
                  style={{
                    fontSize: "0.8125rem",
                    fontWeight: 500,
                    color: tokens.color.foreground,
                    whiteSpace: "nowrap",
                  }}
                >
                  Send
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
