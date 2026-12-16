"use client";

import { gql } from "@apollo/client";
import { useMutation, useQuery } from "@apollo/client/react";
import {
  startAuthentication,
  type PublicKeyCredentialRequestOptionsJSON,
} from "@simplewebauthn/browser";
import { Badge, Button, Card, Input, tokens } from "@verifyflow/ui";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ACCOUNT_FIELDS_FRAGMENT, formatCents } from "@/lib/apollo";

const TRANSFER_FORM_QUERY = gql`
  ${ACCOUNT_FIELDS_FRAGMENT}
  query TransferFormData {
    me {
      id
      email
    }
    accounts {
      ...AccountFields
    }
    beneficiaries {
      id
      name
      accountLabel
    }
  }
`;

const BEGIN_STEP_UP = gql`
  mutation BeginTransferStepUp {
    beginTransferStepUp {
      challengeId
      optionsJson
    }
  }
`;

const CREATE_TRANSFER = gql`
  ${ACCOUNT_FIELDS_FRAGMENT}
  mutation CreateTransfer($input: CreateTransferInput!) {
    createTransfer(input: $input) {
      transfer {
        id
        beneficiaryName
        amountCents
        currency
        reference
        status
      }
      updatedAccount {
        ...AccountFields
      }
    }
  }
`;

interface TransferFormData {
  me: { id: string; email: string } | null;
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
  }>;
}

const selectStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: tokens.radius.md,
  border: `1px solid ${tokens.color.border}`,
  backgroundColor: tokens.color.surface,
  color: tokens.color.foreground,
  fontFamily: tokens.font.sans,
  fontSize: "0.9375rem",
  lineHeight: 1.4,
};

export default function NewTransferPage() {
  const { data, loading, error } = useQuery<TransferFormData>(TRANSFER_FORM_QUERY);
  const [beginStepUp] = useMutation<{
    beginTransferStepUp: { challengeId: string; optionsJson: string };
  }>(BEGIN_STEP_UP);
  const [createTransfer] = useMutation<{
    createTransfer: {
      transfer: { id: string; beneficiaryName: string; amountCents: number; currency: string };
    };
  }>(CREATE_TRANSFER, {
    refetchQueries: ["DashboardData", "TransferFormData"],
  });

  const [fromAccountId, setFromAccountId] = useState("");
  const [beneficiaryId, setBeneficiaryId] = useState("");
  const [amountUsd, setAmountUsd] = useState("150.00");
  const [reference, setReference] = useState("Vendor invoice");
  const [amountError, setAmountError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selectedAccount =
    data?.accounts.find((a) => a.id === fromAccountId) ?? data?.accounts[0];
  const selectedBeneficiary =
    data?.beneficiaries.find((b) => b.id === beneficiaryId) ?? data?.beneficiaries[0];
  const selectedAccountId = selectedAccount?.id ?? "";
  const selectedBeneficiaryId = selectedBeneficiary?.id ?? "";

  const parsedAmount = Number(amountUsd);
  const amountCentsPreview = Number.isFinite(parsedAmount) && parsedAmount > 0
    ? Math.round(parsedAmount * 100)
    : 0;
  const remainingCents = selectedAccount
    ? selectedAccount.balanceCents - amountCentsPreview
    : 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAmountError("");
    setFormError("");
    setSuccessMessage("");

    const parsed = Number(amountUsd);
    const amountCents = Math.round(parsed * 100);
    if (!Number.isFinite(parsed) || amountCents <= 0) {
      setAmountError("Enter a valid positive amount in USD.");
      return;
    }

    setSubmitting(true);
    try {
      const stepUpRes = await beginStepUp();
      const challenge = stepUpRes.data?.beginTransferStepUp;
      if (!challenge) {
        throw new Error("Could not initiate passkey step-up verification");
      }

      const optionsJSON = JSON.parse(
        challenge.optionsJson,
      ) as PublicKeyCredentialRequestOptionsJSON;
      const stepUpAssertion = await startAuthentication({ optionsJSON });

      const result = await createTransfer({
        variables: {
          input: {
            fromAccountId: selectedAccountId,
            beneficiaryId: selectedBeneficiaryId,
            amountCents,
            reference: reference.trim() || "Payment transfer",
            idempotencyKey: crypto.randomUUID(),
            stepUpChallengeId: challenge.challengeId,
            stepUpResponseJson: JSON.stringify(stepUpAssertion),
          },
        },
      });

      const created = result.data?.createTransfer.transfer;
      if (created) {
        setSuccessMessage(
          `Transfer ${created.id} completed: ${formatCents(created.amountCents, created.currency)} to ${created.beneficiaryName}.`,
        );
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Transfer failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading && !data) {
    return (
      <div aria-live="polite">
        <h1 style={{ marginTop: 0, fontSize: "1.5rem", fontWeight: 700 }}>New Transfer</h1>
        <p style={{ color: tokens.color.muted }}>Loading transfer form...</p>
      </div>
    );
  }

  if (error || !data?.me) {
    return (
      <div style={{ maxWidth: "520px" }}>
        <Card title="Sign in required">
          <p style={{ marginTop: 0, color: tokens.color.muted, fontSize: "0.9375rem" }}>
            You must sign in with a passkey before creating a transfer.
          </p>
          <Link href="/login" className="vf-btn-link-primary">
            Go to Passkey Login
          </Link>
        </Card>
      </div>
    );
  }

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
        <div style={{ display: "flex", alignItems: "center", gap: tokens.space.sm }}>
          <h1
            style={{
              margin: 0,
              fontSize: "1.5rem",
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: tokens.color.foreground,
            }}
          >
            New Transfer
          </h1>
          <Badge tone="neutral">Passkey Step-Up</Badge>
        </div>

        <Link
          href="/dashboard"
          style={{ fontSize: "0.875rem", fontWeight: 500, color: tokens.color.muted }}
        >
          Back to dashboard
        </Link>
      </div>

      <div className="vf-transfer-grid">
        <Card>
          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", flexDirection: "column", gap: tokens.space.md }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label
                htmlFor="from-account"
                style={{ fontSize: "0.8125rem", fontWeight: 500, color: tokens.color.foreground }}
              >
                From account
              </label>
              <select
                id="from-account"
                value={selectedAccountId}
                onChange={(e) => setFromAccountId(e.target.value)}
                data-testid="from-account-select"
                style={selectStyle}
              >
                {data.accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({acc.maskedNumber}) — {formatCents(acc.balanceCents, acc.currency)}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label
                htmlFor="beneficiary"
                style={{ fontSize: "0.8125rem", fontWeight: 500, color: tokens.color.foreground }}
              >
                Beneficiary
              </label>
              <select
                id="beneficiary"
                value={selectedBeneficiaryId}
                onChange={(e) => setBeneficiaryId(e.target.value)}
                data-testid="beneficiary-select"
                style={selectStyle}
              >
                {data.beneficiaries.map((ben) => (
                  <option key={ben.id} value={ben.id}>
                    {ben.name} ({ben.accountLabel})
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Amount (USD)"
              type="number"
              step="0.01"
              min="0.01"
              value={amountUsd}
              onChange={(e) => setAmountUsd(e.target.value)}
              hint={
                selectedAccount
                  ? `Available: ${formatCents(selectedAccount.balanceCents, selectedAccount.currency)}`
                  : undefined
              }
              error={amountError}
              data-testid="transfer-amount-input"
              required
            />

            <Input
              label="Reference"
              type="text"
              maxLength={80}
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              data-testid="transfer-reference-input"
            />

            <Button
              type="submit"
              variant="primary"
              fullWidth
              isLoading={submitting}
              data-testid="submit-transfer-btn"
              style={{ marginTop: "4px" }}
            >
              Confirm with passkey & send
            </Button>

            <div aria-live="polite" data-testid="transfer-status">
              {successMessage ? (
                <p
                  style={{
                    margin: 0,
                    padding: "10px 12px",
                    borderRadius: tokens.radius.md,
                    backgroundColor: tokens.color.successSurface,
                    border: `1px solid ${tokens.color.successBorder}`,
                    color: tokens.color.success,
                    fontSize: "0.875rem",
                    fontWeight: 500,
                  }}
                >
                  {successMessage}
                </p>
              ) : null}
              {formError ? (
                <p
                  role="alert"
                  style={{
                    margin: 0,
                    padding: "10px 12px",
                    borderRadius: tokens.radius.md,
                    backgroundColor: tokens.color.dangerSurface,
                    border: `1px solid ${tokens.color.dangerBorder}`,
                    color: tokens.color.danger,
                    fontSize: "0.875rem",
                    fontWeight: 500,
                  }}
                >
                  {formError}
                </p>
              ) : null}
            </div>
          </form>
        </Card>

        <Card title="Transfer Summary">
          <dl
            style={{
              margin: 0,
              display: "flex",
              flexDirection: "column",
              gap: "14px",
              fontSize: "0.875rem",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: tokens.space.md }}>
              <dt style={{ color: tokens.color.muted }}>Source account</dt>
              <dd style={{ margin: 0, textAlign: "right" }}>
                <div style={{ fontWeight: 500, color: tokens.color.foreground }}>
                  {selectedAccount?.name ?? "—"}
                </div>
                <div className="vf-mono" style={{ fontSize: "0.75rem", color: tokens.color.muted }}>
                  {selectedAccount?.maskedNumber ?? "—"}
                </div>
              </dd>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", gap: tokens.space.md }}>
              <dt style={{ color: tokens.color.muted }}>Recipient</dt>
              <dd style={{ margin: 0, textAlign: "right" }}>
                <div style={{ fontWeight: 500, color: tokens.color.foreground }}>
                  {selectedBeneficiary?.name ?? "—"}
                </div>
                <div className="vf-mono" style={{ fontSize: "0.75rem", color: tokens.color.muted }}>
                  {selectedBeneficiary?.accountLabel ?? "—"}
                </div>
              </dd>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: tokens.space.md,
                paddingTop: "14px",
                borderTop: `1px solid ${tokens.color.border}`,
              }}
            >
              <dt style={{ color: tokens.color.muted }}>Amount</dt>
              <dd
                className="vf-tabular"
                style={{ margin: 0, fontWeight: 600, color: tokens.color.foreground }}
              >
                {formatCents(amountCentsPreview, selectedAccount?.currency ?? "USD")}
              </dd>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", gap: tokens.space.md }}>
              <dt style={{ color: tokens.color.muted }}>Balance after transfer</dt>
              <dd
                className="vf-tabular"
                style={{
                  margin: 0,
                  fontWeight: 600,
                  color: remainingCents < 0 ? tokens.color.danger : tokens.color.foreground,
                }}
              >
                {formatCents(remainingCents, selectedAccount?.currency ?? "USD")}
              </dd>
            </div>
          </dl>

          <div
            style={{
              marginTop: tokens.space.lg,
              paddingTop: tokens.space.md,
              borderTop: `1px solid ${tokens.color.border}`,
              fontSize: "0.8125rem",
              color: tokens.color.muted,
            }}
          >
            WebAuthn step-up assertion required before settlement.
          </div>
        </Card>
      </div>
    </div>
  );
}
