import { randomUUID } from "node:crypto";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { AppError } from "../errors.js";
import {
  DEMO_USER_ID,
  type ApiStore,
  type ChallengePurpose,
  type StoredPasskey,
  type User,
} from "../store.js";
import { createSessionToken } from "./sessionService.js";

const CHALLENGE_TTL_MS = 5 * 60 * 1000;

export interface WebAuthnConfig {
  rpName: string;
  rpID: string;
  origin: string;
}

export function getWebAuthnConfig(): WebAuthnConfig {
  return {
    rpName: process.env.RP_NAME ?? "VerifyFlow",
    rpID: process.env.RP_ID ?? "localhost",
    origin: process.env.ORIGIN ?? "http://localhost:3000",
  };
}

function getUserPasskeys(store: ApiStore, userId: string): StoredPasskey[] {
  return Array.from(store.passkeys.values()).filter((pk) => pk.userId === userId);
}

function saveChallenge(
  store: ApiStore,
  challenge: string,
  purpose: ChallengePurpose,
  userId: string,
  nowMs = Date.now(),
): string {
  for (const [key, record] of store.challenges.entries()) {
    if (record.expiresAt <= nowMs) {
      store.challenges.delete(key);
    }
  }
  const id = randomUUID();
  store.challenges.set(id, {
    id,
    challenge,
    purpose,
    userId,
    expiresAt: nowMs + CHALLENGE_TTL_MS,
  });
  return id;
}

function consumeChallenge(
  store: ApiStore,
  challengeId: string,
  expectedPurpose: ChallengePurpose,
  expectedUserId?: string,
  nowMs = Date.now(),
): { challenge: string; userId: string } {
  const record = store.challenges.get(challengeId);
  if (!record) {
    throw new AppError("VALIDATION", "WebAuthn challenge is invalid or already used");
  }
  store.challenges.delete(challengeId);

  if (record.purpose !== expectedPurpose) {
    throw new AppError("FORBIDDEN", "WebAuthn challenge purpose mismatch");
  }
  if (expectedUserId && record.userId !== expectedUserId) {
    throw new AppError("FORBIDDEN", "WebAuthn challenge does not belong to current user");
  }
  if (record.expiresAt <= nowMs) {
    throw new AppError("VALIDATION", "WebAuthn challenge has expired");
  }

  return { challenge: record.challenge, userId: record.userId };
}

function parseJsonResponse<T>(raw: string, label: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new AppError("VALIDATION", `Invalid ${label} JSON payload`);
  }
}

export async function beginPasskeyRegistration(
  store: ApiStore,
  config = getWebAuthnConfig(),
): Promise<{ challengeId: string; optionsJson: string }> {
  const user = store.users.get(DEMO_USER_ID);
  if (!user) {
    throw new AppError("NOT_FOUND", "Demo user not found");
  }

  const existingPasskeys = getUserPasskeys(store, user.id);
  const options = await generateRegistrationOptions({
    rpName: config.rpName,
    rpID: config.rpID,
    userName: user.email,
    userDisplayName: user.displayName,
    attestationType: "none",
    excludeCredentials: existingPasskeys.map((pk) => ({
      id: pk.id,
      transports: pk.transports,
    })),
    authenticatorSelection: {
      residentKey: "preferred",
      userVerification: "preferred",
    },
  });

  const challengeId = saveChallenge(store, options.challenge, "register", user.id);
  return {
    challengeId,
    optionsJson: JSON.stringify(options),
  };
}

export async function finishPasskeyRegistration(
  store: ApiStore,
  challengeId: string,
  responseJson: string,
  config = getWebAuthnConfig(),
): Promise<{ user: User; sessionToken: string }> {
  const { challenge, userId } = consumeChallenge(store, challengeId, "register");
  const user = store.users.get(userId);
  if (!user) {
    throw new AppError("NOT_FOUND", "User not found");
  }

  const response = parseJsonResponse<RegistrationResponseJSON>(responseJson, "registration");
  let verification;
  try {
    verification = await verifyRegistrationResponse({
      response,
      expectedChallenge: challenge,
      expectedOrigin: config.origin,
      expectedRPID: config.rpID,
      requireUserVerification: false,
    });
  } catch {
    throw new AppError("VALIDATION", "Passkey registration verification failed");
  }

  if (!verification.verified || !verification.registrationInfo) {
    throw new AppError("VALIDATION", "Passkey registration could not be verified");
  }

  const { credential, credentialDeviceType, credentialBackedUp } = verification.registrationInfo;
  store.passkeys.set(credential.id, {
    id: credential.id,
    userId: user.id,
    publicKey: credential.publicKey,
    counter: credential.counter,
    deviceType: credentialDeviceType,
    backedUp: credentialBackedUp,
    transports: credential.transports as StoredPasskey["transports"],
  });

  return {
    user,
    sessionToken: createSessionToken(user),
  };
}

export async function beginPasskeyLogin(
  store: ApiStore,
  config = getWebAuthnConfig(),
): Promise<{ challengeId: string; optionsJson: string }> {
  const user = store.users.get(DEMO_USER_ID);
  if (!user) {
    throw new AppError("NOT_FOUND", "Demo user not found");
  }

  const passkeys = getUserPasskeys(store, user.id);
  const options = await generateAuthenticationOptions({
    rpID: config.rpID,
    userVerification: "preferred",
    allowCredentials: passkeys.map((pk) => ({
      id: pk.id,
      transports: pk.transports,
    })),
  });

  const challengeId = saveChallenge(store, options.challenge, "login", user.id);
  return {
    challengeId,
    optionsJson: JSON.stringify(options),
  };
}

export async function finishPasskeyLogin(
  store: ApiStore,
  challengeId: string,
  responseJson: string,
  config = getWebAuthnConfig(),
): Promise<{ user: User; sessionToken: string }> {
  const { challenge } = consumeChallenge(store, challengeId, "login");
  const response = parseJsonResponse<AuthenticationResponseJSON>(responseJson, "authentication");

  const passkey = store.passkeys.get(response.id);
  if (!passkey) {
    throw new AppError("UNAUTHENTICATED", "Passkey not recognized");
  }

  const user = store.users.get(passkey.userId);
  if (!user) {
    throw new AppError("UNAUTHENTICATED", "User not found");
  }

  let verification;
  try {
    verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge: challenge,
      expectedOrigin: config.origin,
      expectedRPID: config.rpID,
      requireUserVerification: false,
      credential: {
        id: passkey.id,
        publicKey: passkey.publicKey,
        counter: passkey.counter,
        transports: passkey.transports,
      },
    });
  } catch {
    throw new AppError("UNAUTHENTICATED", "Passkey authentication verification failed");
  }

  if (!verification.verified) {
    throw new AppError("UNAUTHENTICATED", "Passkey authentication rejected");
  }

  passkey.counter = verification.authenticationInfo.newCounter;

  return {
    user,
    sessionToken: createSessionToken(user),
  };
}

export async function beginTransferStepUp(
  store: ApiStore,
  userId: string,
  config = getWebAuthnConfig(),
): Promise<{ challengeId: string; optionsJson: string }> {
  const passkeys = getUserPasskeys(store, userId);
  if (passkeys.length === 0) {
    throw new AppError("STEP_UP_REQUIRED", "Register a passkey before confirming a transfer");
  }

  const options = await generateAuthenticationOptions({
    rpID: config.rpID,
    userVerification: "required",
    allowCredentials: passkeys.map((pk) => ({
      id: pk.id,
      transports: pk.transports,
    })),
  });

  const challengeId = saveChallenge(store, options.challenge, "step-up", userId);
  return {
    challengeId,
    optionsJson: JSON.stringify(options),
  };
}

export async function verifyTransferStepUp(
  store: ApiStore,
  userId: string,
  challengeId: string,
  responseJson: string,
  config = getWebAuthnConfig(),
): Promise<void> {
  const { challenge } = consumeChallenge(store, challengeId, "step-up", userId);
  const response = parseJsonResponse<AuthenticationResponseJSON>(responseJson, "step-up");

  const passkey = store.passkeys.get(response.id);
  if (!passkey || passkey.userId !== userId) {
    throw new AppError("FORBIDDEN", "Passkey does not belong to current user");
  }

  let verification;
  try {
    verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge: challenge,
      expectedOrigin: config.origin,
      expectedRPID: config.rpID,
      requireUserVerification: true,
      credential: {
        id: passkey.id,
        publicKey: passkey.publicKey,
        counter: passkey.counter,
        transports: passkey.transports,
      },
    });
  } catch {
    throw new AppError("STEP_UP_REQUIRED", "Step-up passkey verification failed");
  }

  if (!verification.verified || !verification.authenticationInfo.userVerified) {
    throw new AppError("STEP_UP_REQUIRED", "User verification is required to confirm transfer");
  }

  passkey.counter = verification.authenticationInfo.newCounter;
}
