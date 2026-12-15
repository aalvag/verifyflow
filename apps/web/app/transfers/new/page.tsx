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

  const selectedAccountId = fromAccountId || data?.accounts[0]?.id || "";
  const selectedBeneficiaryId = beneficiaryId || data?.beneficiaries[0]?.id || "";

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
        <h1 style={{ marginTop: 0 }}>New Transfer</h1>
        <p style={{ color: tokens.color.muted }}>Loading transfer form...</p>
      </div>
    );
  }

  if (error || !data?.me) {
    return (
      <Card title="Sign in required">
        <p style={{ marginTop: 0, color: tokens.color.muted }}>
          You must sign in with a passkey before creating a transfer.
        </p>
        <Link href="/login">Go to Passkey Login</Link>
      </Card>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: tokens.space.lg, maxWidth: "560px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: tokens.space.sm }}>
        <h1 style={{ margin: 0, fontSize: "1.75rem" }}>New Transfer</h1>
        <Badge tone="accent">Passkey Step-Up</Badge>
      </div>

      <Card>
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: tokens.space.md }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: tokens.space.xs }}>
            <label htmlFor="from-account" style={{ fontSize: "0.875rem", fontWeight: 600 }}>
              From account
            </label>
            <select
              id="from-account"
              value={selectedAccountId}
              onChange={(e) => setFromAccountId(e.target.value)}
              data-testid="from-account-select"
              style={{
                padding: `${tokens.space.sm} ${tokens.space.md}`,
                borderRadius: tokens.radius.md,
                border: `1px solid ${tokens.color.muted}`,
                backgroundColor: tokens.color.background,
                color: tokens.color.foreground,
                fontSize: "1rem",
              }}
            >
              {data.accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({acc.maskedNumber}) — {formatCents(acc.balanceCents, acc.currency)}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: tokens.space.xs }}>
            <label htmlFor="beneficiary" style={{ fontSize: "0.875rem", fontWeight: 600 }}>
              Beneficiary
            </label>
            <select
              id="beneficiary"
              value={selectedBeneficiaryId}
              onChange={(e) => setBeneficiaryId(e.target.value)}
              data-testid="beneficiary-select"
              style={{
                padding: `${tokens.space.sm} ${tokens.space.md}`,
                borderRadius: tokens.radius.md,
                border: `1px solid ${tokens.color.muted}`,
                backgroundColor: tokens.color.background,
                color: tokens.color.foreground,
                fontSize: "1rem",
              }}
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

          <div style={{ display: "flex", gap: tokens.space.md, alignItems: "center", flexWrap: "wrap" }}>
            <Button
              type="submit"
              variant="primary"
              isLoading={submitting}
              data-testid="submit-transfer-btn"
            >
              Confirm with passkey & send
            </Button>
            <Link href="/dashboard">Back to dashboard</Link>
          </div>

          <div aria-live="polite" data-testid="transfer-status">
            {successMessage ? (
              <p style={{ margin: 0, color: tokens.color.success, fontWeight: 600 }}>
                {successMessage}
              </p>
            ) : null}
            {formError ? (
              <p role="alert" style={{ margin: 0, color: tokens.color.danger, fontWeight: 500 }}>
                {formError}
              </p>
            ) : null}
          </div>
        </form>
      </Card>
    </div>
  );
}
