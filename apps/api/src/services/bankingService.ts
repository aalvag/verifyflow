import { randomUUID } from "node:crypto";
import { AppError } from "../errors.js";
import type { Account, ApiStore, Beneficiary, Transfer } from "../store.js";
import { verifyTransferStepUp, type WebAuthnConfig } from "./authService.js";

export interface CreateTransferParams {
  userId: string;
  fromAccountId: string;
  beneficiaryId: string;
  amountCents: number;
  reference: string;
  idempotencyKey: string;
  stepUpChallengeId: string;
  stepUpResponseJson: string;
}

export function listAccounts(store: ApiStore, userId: string): Account[] {
  return Array.from(store.accounts.values()).filter((acc) => acc.userId === userId);
}

export function listBeneficiaries(store: ApiStore, userId: string): Beneficiary[] {
  return Array.from(store.beneficiaries.values()).filter((ben) => ben.userId === userId);
}

export function listTransfers(store: ApiStore, userId: string): Transfer[] {
  return store.transfers
    .filter((tx) => tx.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createTransfer(
  store: ApiStore,
  params: CreateTransferParams,
  webAuthnConfig?: WebAuthnConfig,
): Promise<{ transfer: Transfer; updatedAccount: Account }> {
  const {
    userId,
    fromAccountId,
    beneficiaryId,
    amountCents,
    reference,
    idempotencyKey,
    stepUpChallengeId,
    stepUpResponseJson,
  } = params;

  if (!Number.isInteger(amountCents) || amountCents <= 0) {
    throw new AppError("VALIDATION", "Transfer amount must be a positive integer in cents");
  }
  if (!idempotencyKey.trim()) {
    throw new AppError("VALIDATION", "Idempotency key is required");
  }
  if (!stepUpChallengeId.trim() || !stepUpResponseJson.trim()) {
    throw new AppError("STEP_UP_REQUIRED", "Passkey step-up confirmation is required");
  }

  const fromAccount = store.accounts.get(fromAccountId);
  if (!fromAccount || fromAccount.userId !== userId) {
    throw new AppError("NOT_FOUND", "Source account not found");
  }

  const beneficiary = store.beneficiaries.get(beneficiaryId);
  if (!beneficiary || beneficiary.userId !== userId) {
    throw new AppError("NOT_FOUND", "Beneficiary not found");
  }

  // Verify step-up before executing or replaying transfer
  await verifyTransferStepUp(store, userId, stepUpChallengeId, stepUpResponseJson, webAuthnConfig);

  const existing = store.transfers.find(
    (tx) => tx.userId === userId && tx.idempotencyKey === idempotencyKey,
  );
  if (existing) {
    return { transfer: existing, updatedAccount: fromAccount };
  }

  if (fromAccount.balanceCents < amountCents) {
    throw new AppError("INSUFFICIENT_FUNDS", "Insufficient balance in selected account");
  }

  fromAccount.balanceCents -= amountCents;

  const transfer: Transfer = {
    id: `tx-${randomUUID().slice(0, 8)}`,
    userId,
    fromAccountId: fromAccount.id,
    beneficiaryId: beneficiary.id,
    beneficiaryName: beneficiary.name,
    amountCents,
    currency: fromAccount.currency,
    reference: reference.trim() || "Payment transfer",
    status: "COMPLETED",
    idempotencyKey,
    createdAt: new Date().toISOString(),
  };

  store.transfers.unshift(transfer);

  return { transfer, updatedAccount: fromAccount };
}
