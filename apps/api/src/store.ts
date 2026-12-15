import type { AuthenticatorTransport, CredentialDeviceType } from "@simplewebauthn/server";

export interface User {
  id: string;
  email: string;
  displayName: string;
}

export interface StoredPasskey {
  id: string;
  userId: string;
  publicKey: Uint8Array<ArrayBuffer>;
  counter: number;
  deviceType: CredentialDeviceType;
  backedUp: boolean;
  transports?: AuthenticatorTransport[];
}

export type ChallengePurpose = "register" | "login" | "step-up";

export interface ChallengeRecord {
  id: string;
  challenge: string;
  purpose: ChallengePurpose;
  userId: string;
  expiresAt: number;
}

export interface Account {
  id: string;
  userId: string;
  name: string;
  maskedNumber: string;
  currency: "USD";
  balanceCents: number;
}

export interface Beneficiary {
  id: string;
  userId: string;
  name: string;
  accountLabel: string;
  currency: "USD";
}

export interface Transfer {
  id: string;
  userId: string;
  fromAccountId: string;
  beneficiaryId: string;
  beneficiaryName: string;
  amountCents: number;
  currency: "USD";
  reference: string;
  status: "COMPLETED";
  idempotencyKey: string;
  createdAt: string;
}

export interface ApiStore {
  users: Map<string, User>;
  passkeys: Map<string, StoredPasskey>;
  challenges: Map<string, ChallengeRecord>;
  accounts: Map<string, Account>;
  beneficiaries: Map<string, Beneficiary>;
  transfers: Transfer[];
}

export const DEMO_USER_ID = "user-demo-1";

export function createStore(): ApiStore {
  const users = new Map<string, User>([
    [
      DEMO_USER_ID,
      {
        id: DEMO_USER_ID,
        email: "demo@verifyflow.dev",
        displayName: "Demo User",
      },
    ],
  ]);

  const accounts = new Map<string, Account>([
    [
      "acc-checking",
      {
        id: "acc-checking",
        userId: DEMO_USER_ID,
        name: "Operating Checking",
        maskedNumber: "•••• 4821",
        currency: "USD",
        balanceCents: 1250000,
      },
    ],
    [
      "acc-savings",
      {
        id: "acc-savings",
        userId: DEMO_USER_ID,
        name: "Treasury Reserve",
        maskedNumber: "•••• 9104",
        currency: "USD",
        balanceCents: 4800000,
      },
    ],
  ]);

  const beneficiaries = new Map<string, Beneficiary>([
    [
      "ben-acme",
      {
        id: "ben-acme",
        userId: DEMO_USER_ID,
        name: "Acme Cloud Services",
        accountLabel: "ACME-001 · USD",
        currency: "USD",
      },
    ],
    [
      "ben-northwind",
      {
        id: "ben-northwind",
        userId: DEMO_USER_ID,
        name: "Northwind Payroll",
        accountLabel: "NWND-204 · USD",
        currency: "USD",
      },
    ],
    [
      "ben-meridian",
      {
        id: "ben-meridian",
        userId: DEMO_USER_ID,
        name: "Studio Meridian",
        accountLabel: "STRM-889 · USD",
        currency: "USD",
      },
    ],
  ]);

  const transfers: Transfer[] = [
    {
      id: "tx-seed-1",
      userId: DEMO_USER_ID,
      fromAccountId: "acc-checking",
      beneficiaryId: "ben-acme",
      beneficiaryName: "Acme Cloud Services",
      amountCents: 42500,
      currency: "USD",
      reference: "Cloud hosting — Dec",
      status: "COMPLETED",
      idempotencyKey: "seed-tx-1",
      createdAt: "2026-12-10T14:30:00.000Z",
    },
    {
      id: "tx-seed-2",
      userId: DEMO_USER_ID,
      fromAccountId: "acc-checking",
      beneficiaryId: "ben-meridian",
      beneficiaryName: "Studio Meridian",
      amountCents: 185000,
      currency: "USD",
      reference: "Design retainer",
      status: "COMPLETED",
      idempotencyKey: "seed-tx-2",
      createdAt: "2026-12-08T09:15:00.000Z",
    },
  ];

  return {
    users,
    passkeys: new Map(),
    challenges: new Map(),
    accounts,
    beneficiaries,
    transfers,
  };
}
