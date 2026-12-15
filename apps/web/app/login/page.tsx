"use client";

import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import {
  startAuthentication,
  startRegistration,
  type PublicKeyCredentialCreationOptionsJSON,
  type PublicKeyCredentialRequestOptionsJSON,
} from "@simplewebauthn/browser";
import { Badge, Button, Card, tokens } from "@verifyflow/ui";
import { useRouter } from "next/navigation";
import { useState } from "react";

const BEGIN_REGISTRATION = gql`
  mutation BeginPasskeyRegistration {
    beginPasskeyRegistration {
      challengeId
      optionsJson
    }
  }
`;

const FINISH_REGISTRATION = gql`
  mutation FinishPasskeyRegistration($challengeId: ID!, $responseJson: String!) {
    finishPasskeyRegistration(challengeId: $challengeId, responseJson: $responseJson) {
      user {
        id
        email
        displayName
      }
    }
  }
`;

const BEGIN_LOGIN = gql`
  mutation BeginPasskeyLogin {
    beginPasskeyLogin {
      challengeId
      optionsJson
    }
  }
`;

const FINISH_LOGIN = gql`
  mutation FinishPasskeyLogin($challengeId: ID!, $responseJson: String!) {
    finishPasskeyLogin(challengeId: $challengeId, responseJson: $responseJson) {
      user {
        id
        email
        displayName
      }
    }
  }
`;

interface ChallengePayload {
  challengeId: string;
  optionsJson: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [busyAction, setBusyAction] = useState<"register" | "login" | null>(null);

  const [beginReg] = useMutation<{ beginPasskeyRegistration: ChallengePayload }>(BEGIN_REGISTRATION);
  const [finishReg] = useMutation(FINISH_REGISTRATION);
  const [beginLogin] = useMutation<{ beginPasskeyLogin: ChallengePayload }>(BEGIN_LOGIN);
  const [finishLogin] = useMutation(FINISH_LOGIN);

  async function handleRegisterPasskey() {
    setErrorMessage("");
    setStatusMessage("Starting passkey registration...");
    setBusyAction("register");
    try {
      const beginRes = await beginReg();
      const challenge = beginRes.data?.beginPasskeyRegistration;
      if (!challenge) {
        throw new Error("Could not start passkey registration");
      }

      const optionsJSON = JSON.parse(
        challenge.optionsJson,
      ) as PublicKeyCredentialCreationOptionsJSON;
      const registrationResponse = await startRegistration({ optionsJSON });

      await finishReg({
        variables: {
          challengeId: challenge.challengeId,
          responseJson: JSON.stringify(registrationResponse),
        },
      });

      setStatusMessage("Passkey registered. Redirecting to dashboard...");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setStatusMessage("");
      setErrorMessage(err instanceof Error ? err.message : "Passkey registration failed");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleLoginPasskey() {
    setErrorMessage("");
    setStatusMessage("Waiting for passkey authentication...");
    setBusyAction("login");
    try {
      const beginRes = await beginLogin();
      const challenge = beginRes.data?.beginPasskeyLogin;
      if (!challenge) {
        throw new Error("Could not start passkey login");
      }

      const optionsJSON = JSON.parse(
        challenge.optionsJson,
      ) as PublicKeyCredentialRequestOptionsJSON;
      const authResponse = await startAuthentication({ optionsJSON });

      await finishLogin({
        variables: {
          challengeId: challenge.challengeId,
          responseJson: JSON.stringify(authResponse),
        },
      });

      setStatusMessage("Signed in. Redirecting to dashboard...");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setStatusMessage("");
      setErrorMessage(err instanceof Error ? err.message : "Passkey sign-in failed");
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: tokens.space.lg, maxWidth: "560px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: tokens.space.sm }}>
        <h1 style={{ margin: 0, fontSize: "1.75rem" }}>Passkey Access</h1>
        <Badge tone="accent">FIDO2 / WebAuthn</Badge>
      </div>

      <Card title="Demo Account: demo@verifyflow.dev">
        <p style={{ marginTop: 0, color: tokens.color.muted }}>
          Register a new passkey on this device or sign in with a passkey you previously
          registered. Sessions use an HttpOnly cookie.
        </p>

        <div style={{ display: "flex", gap: tokens.space.md, flexWrap: "wrap" }}>
          <Button
            variant="primary"
            onClick={handleRegisterPasskey}
            isLoading={busyAction === "register"}
            disabled={busyAction !== null}
            data-testid="register-passkey-btn"
          >
            Register passkey
          </Button>
          <Button
            variant="secondary"
            onClick={handleLoginPasskey}
            isLoading={busyAction === "login"}
            disabled={busyAction !== null}
            data-testid="login-passkey-btn"
          >
            Sign in with passkey
          </Button>
        </div>

        <div
          aria-live="polite"
          data-testid="auth-status"
          style={{ marginTop: tokens.space.md, minHeight: "1.5rem" }}
        >
          {statusMessage ? (
            <p style={{ margin: 0, color: tokens.color.accent }}>{statusMessage}</p>
          ) : null}
          {errorMessage ? (
            <p role="alert" style={{ margin: 0, color: tokens.color.danger, fontWeight: 500 }}>
              {errorMessage}
            </p>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
