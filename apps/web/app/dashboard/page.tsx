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
        <h1 style={{ marginTop: 0 }}>Dashboard</h1>
        <p style={{ color: tokens.color.muted }}>Loading accounts and transfers...</p>
      </div>
    );
  }

  if (error || !data?.me) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: tokens.space.md, maxWidth: "560px" }}>
        <h1 style={{ margin: 0 }}>Dashboard</h1>
        <Card title="Sign in required">
          <p style={{ marginTop: 0, color: tokens.color.muted }}>
            Please register or sign in with a passkey to view seeded balances and execute
            transfers.
          </p>
          <Link href="/login" data-testid="dashboard-login-link">
            Go to Passkey Login
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: tokens.space.lg }}>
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
          <h1 style={{ margin: 0, fontSize: "1.75rem" }}>Dashboard</h1>
          <p style={{ margin: 0, color: tokens.color.muted }} data-testid="dashboard-user-email">
            Signed in as {data.me.email}
          </p>
        </div>
        <div style={{ display: "flex", gap: tokens.space.sm, alignItems: "center" }}>
          <Link
            href="/transfers/new"
            data-testid="new-transfer-link"
            style={{
              padding: `${tokens.space.sm} ${tokens.space.md}`,
              borderRadius: tokens.radius.md,
              backgroundColor: tokens.color.accent,
              color: tokens.color.background,
              textDecoration: "none",
              fontWeight: 600,
              fontSize: "0.9375rem",
            }}
          >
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

      <section aria-labelledby="accounts-heading">
        <h2 id="accounts-heading" style={{ fontSize: "1.25rem", marginBottom: tokens.space.md }}>
          Accounts
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: tokens.space.md,
          }}
        >
          {data.accounts.map((account) => (
            <Card key={account.id} data-testid={`account-card-${account.id}`}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: tokens.space.sm,
                }}
              >
                <strong>{account.name}</strong>
                <Badge tone="neutral">{account.currency}</Badge>
              </div>
              <p style={{ margin: 0, color: tokens.color.muted, fontSize: "0.875rem" }}>
                {account.maskedNumber}
              </p>
              <p
                style={{
                  margin: `${tokens.space.sm} 0 0`,
                  fontSize: "1.5rem",
                  fontWeight: 700,
                }}
                data-testid={`account-balance-${account.id}`}
              >
                {formatCents(account.balanceCents, account.currency)}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: tokens.space.md,
        }}
      >
        <Card title="Beneficiaries">
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: tokens.space.sm }}>
            {data.beneficiaries.map((ben) => (
              <li
                key={ben.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingBottom: tokens.space.xs,
                  borderBottom: `1px solid ${tokens.color.muted}`,
                }}
              >
                <span>{ben.name}</span>
                <span style={{ color: tokens.color.muted, fontSize: "0.875rem" }}>
                  {ben.accountLabel}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Recent Transfers">
          <ul
            data-testid="transfers-list"
            style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: tokens.space.sm }}
          >
            {data.transfers.map((tx) => (
              <li
                key={tx.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: tokens.space.sm,
                  paddingBottom: tokens.space.xs,
                  borderBottom: `1px solid ${tokens.color.muted}`,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{tx.beneficiaryName}</div>
                  <div style={{ fontSize: "0.8125rem", color: tokens.color.muted }}>
                    {tx.reference}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 600 }}>
                    {formatCents(tx.amountCents, tx.currency)}
                  </div>
                  <Badge tone="success">{tx.status}</Badge>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
