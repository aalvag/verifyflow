import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createApiApp } from "./app.js";
import { VirtualAuthenticator } from "./test/virtualAuthenticator.js";

interface GraphQLResponse<T = Record<string, unknown>> {
  data?: T;
  errors?: Array<{ message: string; extensions?: { code?: string } }>;
}

async function graphqlRequest<T = Record<string, unknown>>(
  app: ReturnType<typeof createApiApp>,
  query: string,
  variables?: Record<string, unknown>,
  cookie?: string,
): Promise<{ status: number; body: GraphQLResponse<T>; setCookies: string[] }> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (cookie) {
    headers.cookie = cookie;
  }

  const response = await app.fetch("http://localhost/graphql", {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  });

  const body = (await response.json()) as GraphQLResponse<T>;
  const setCookies = response.headers.getSetCookie();
  return { status: response.status, body, setCookies };
}

function extractSessionCookie(setCookies: string[]): string {
  const match = setCookies.find((c) => c.startsWith("vf_session="));
  assert.ok(match, "Expected vf_session Set-Cookie header");
  assert.ok(match.includes("HttpOnly"), "Session cookie must be HttpOnly");
  return match.split(";")[0] ?? "";
}

describe("VerifyFlow GraphQL API", () => {
  it("responds with ok on health query", async () => {
    const app = createApiApp();
    const res = await graphqlRequest<{ health: string }>(app, "{ health }");
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.data, { health: "ok" });
  });

  it("blocks private queries with UNAUTHENTICATED when signed out", async () => {
    const app = createApiApp();
    const meRes = await graphqlRequest<{ me: unknown }>(app, "{ me { id } }");
    assert.equal(meRes.body.data?.me, null);

    const accountsRes = await graphqlRequest(app, "{ accounts { id } }");
    assert.equal(accountsRes.body.errors?.[0]?.extensions?.code, "UNAUTHENTICATED");
  });

  it("registers a passkey, authenticates, enforces step-up on transfer, and respects idempotency", async () => {
    const app = createApiApp();
    const auth = new VirtualAuthenticator();

    // 1. Register passkey
    const beginReg = await graphqlRequest<{
      beginPasskeyRegistration: { challengeId: string; optionsJson: string };
    }>(app, "mutation { beginPasskeyRegistration { challengeId optionsJson } }");
    const regChallenge = beginReg.body.data?.beginPasskeyRegistration;
    assert.ok(regChallenge);

    const regResponseJson = auth.createRegistrationResponse(regChallenge.optionsJson);
    const finishReg = await graphqlRequest<{
      finishPasskeyRegistration: { user: { id: string; email: string } };
    }>(
      app,
      `mutation($challengeId: ID!, $responseJson: String!) {
        finishPasskeyRegistration(challengeId: $challengeId, responseJson: $responseJson) {
          user { id email }
        }
      }`,
      { challengeId: regChallenge.challengeId, responseJson: regResponseJson },
    );

    assert.equal(finishReg.body.errors, undefined);
    assert.equal(finishReg.body.data?.finishPasskeyRegistration.user.email, "demo@verifyflow.dev");
    const sessionCookie = extractSessionCookie(finishReg.setCookies);

    // 2. Query accounts & beneficiaries with HttpOnly session cookie
    const dashboardRes = await graphqlRequest<{
      accounts: Array<{ id: string; balanceCents: number }>;
      beneficiaries: Array<{ id: string; name: string }>;
    }>(
      app,
      `{
        accounts { id balanceCents }
        beneficiaries { id name }
      }`,
      undefined,
      sessionCookie,
    );
    assert.equal(dashboardRes.body.errors, undefined);
    assert.equal(dashboardRes.body.data?.accounts.length, 2);
    assert.equal(dashboardRes.body.data?.beneficiaries.length, 3);
    const initialCheckingBalance = dashboardRes.body.data?.accounts[0]?.balanceCents ?? 0;

    // 3. Reject transfer without valid step-up
    const noStepUpRes = await graphqlRequest(
      app,
      `mutation($input: CreateTransferInput!) {
        createTransfer(input: $input) { transfer { id } }
      }`,
      {
        input: {
          fromAccountId: "acc-checking",
          beneficiaryId: "ben-acme",
          amountCents: 10000,
          reference: "Missing step-up",
          idempotencyKey: "idem-1",
          stepUpChallengeId: "",
          stepUpResponseJson: "",
        },
      },
      sessionCookie,
    );
    assert.equal(noStepUpRes.body.errors?.[0]?.extensions?.code, "STEP_UP_REQUIRED");

    // 4. Reject step-up if userVerified flag is false
    const beginStepUpBad = await graphqlRequest<{
      beginTransferStepUp: { challengeId: string; optionsJson: string };
    }>(app, "mutation { beginTransferStepUp { challengeId optionsJson } }", undefined, sessionCookie);
    const badStepUpChallenge = beginStepUpBad.body.data?.beginTransferStepUp;
    assert.ok(badStepUpChallenge);

    const unverifiedResponse = auth.createAuthenticationResponse(badStepUpChallenge.optionsJson, {
      userVerified: false,
    });
    const unverifiedTransfer = await graphqlRequest(
      app,
      `mutation($input: CreateTransferInput!) {
        createTransfer(input: $input) { transfer { id } }
      }`,
      {
        input: {
          fromAccountId: "acc-checking",
          beneficiaryId: "ben-acme",
          amountCents: 10000,
          reference: "No UV",
          idempotencyKey: "idem-2",
          stepUpChallengeId: badStepUpChallenge.challengeId,
          stepUpResponseJson: unverifiedResponse,
        },
      },
      sessionCookie,
    );
    assert.equal(unverifiedTransfer.body.errors?.[0]?.extensions?.code, "STEP_UP_REQUIRED");

    // 5. Execute transfer with valid step-up
    const beginStepUp = await graphqlRequest<{
      beginTransferStepUp: { challengeId: string; optionsJson: string };
    }>(app, "mutation { beginTransferStepUp { challengeId optionsJson } }", undefined, sessionCookie);
    const stepUpChallenge = beginStepUp.body.data?.beginTransferStepUp;
    assert.ok(stepUpChallenge);

    const stepUpResponseJson = auth.createAuthenticationResponse(stepUpChallenge.optionsJson, {
      userVerified: true,
    });
    const transferRes = await graphqlRequest<{
      createTransfer: {
        transfer: { id: string; amountCents: number; status: string };
        updatedAccount: { balanceCents: number };
      };
    }>(
      app,
      `mutation($input: CreateTransferInput!) {
        createTransfer(input: $input) {
          transfer { id amountCents status }
          updatedAccount { balanceCents }
        }
      }`,
      {
        input: {
          fromAccountId: "acc-checking",
          beneficiaryId: "ben-acme",
          amountCents: 25000,
          reference: "Invoice #42",
          idempotencyKey: "idem-success-1",
          stepUpChallengeId: stepUpChallenge.challengeId,
          stepUpResponseJson,
        },
      },
      sessionCookie,
    );

    assert.equal(transferRes.body.errors, undefined);
    assert.equal(transferRes.body.data?.createTransfer.transfer.amountCents, 25000);
    assert.equal(transferRes.body.data?.createTransfer.transfer.status, "COMPLETED");
    assert.equal(
      transferRes.body.data?.createTransfer.updatedAccount.balanceCents,
      initialCheckingBalance - 25000,
    );

    // 6. Idempotent retry with fresh step-up does not double-debit
    const beginStepUpRetry = await graphqlRequest<{
      beginTransferStepUp: { challengeId: string; optionsJson: string };
    }>(app, "mutation { beginTransferStepUp { challengeId optionsJson } }", undefined, sessionCookie);
    const retryChallenge = beginStepUpRetry.body.data?.beginTransferStepUp;
    assert.ok(retryChallenge);

    const retryRes = await graphqlRequest<{
      createTransfer: {
        transfer: { id: string };
        updatedAccount: { balanceCents: number };
      };
    }>(
      app,
      `mutation($input: CreateTransferInput!) {
        createTransfer(input: $input) {
          transfer { id }
          updatedAccount { balanceCents }
        }
      }`,
      {
        input: {
          fromAccountId: "acc-checking",
          beneficiaryId: "ben-acme",
          amountCents: 25000,
          reference: "Invoice #42",
          idempotencyKey: "idem-success-1",
          stepUpChallengeId: retryChallenge.challengeId,
          stepUpResponseJson: auth.createAuthenticationResponse(retryChallenge.optionsJson),
        },
      },
      sessionCookie,
    );
    assert.equal(
      retryRes.body.data?.createTransfer.transfer.id,
      transferRes.body.data?.createTransfer.transfer.id,
    );
    assert.equal(
      retryRes.body.data?.createTransfer.updatedAccount.balanceCents,
      initialCheckingBalance - 25000,
    );

    // 7. Logout clears cookie and subsequent passkey login works
    const logoutRes = await graphqlRequest<{ logout: boolean }>(
      app,
      "mutation { logout }",
      undefined,
      sessionCookie,
    );
    assert.equal(logoutRes.body.data?.logout, true);
    assert.ok(logoutRes.setCookies.some((c) => c.startsWith("vf_session=;") || c.includes("Max-Age=0")));

    const beginLogin = await graphqlRequest<{
      beginPasskeyLogin: { challengeId: string; optionsJson: string };
    }>(app, "mutation { beginPasskeyLogin { challengeId optionsJson } }");
    const loginChallenge = beginLogin.body.data?.beginPasskeyLogin;
    assert.ok(loginChallenge);

    const finishLogin = await graphqlRequest<{
      finishPasskeyLogin: { user: { email: string } };
    }>(
      app,
      `mutation($challengeId: ID!, $responseJson: String!) {
        finishPasskeyLogin(challengeId: $challengeId, responseJson: $responseJson) {
          user { email }
        }
      }`,
      {
        challengeId: loginChallenge.challengeId,
        responseJson: auth.createAuthenticationResponse(loginChallenge.optionsJson),
      },
    );
    assert.equal(finishLogin.body.errors, undefined);
    assert.equal(finishLogin.body.data?.finishPasskeyLogin.user.email, "demo@verifyflow.dev");
    const loginCookie = extractSessionCookie(finishLogin.setCookies);

    // 8. Reject insufficient funds even with valid step-up
    const beginStepUpOverdraft = await graphqlRequest<{
      beginTransferStepUp: { challengeId: string; optionsJson: string };
    }>(app, "mutation { beginTransferStepUp { challengeId optionsJson } }", undefined, loginCookie);
    const overdraftChallenge = beginStepUpOverdraft.body.data?.beginTransferStepUp;
    assert.ok(overdraftChallenge);

    const overdraftRes = await graphqlRequest(
      app,
      `mutation($input: CreateTransferInput!) {
        createTransfer(input: $input) { transfer { id } }
      }`,
      {
        input: {
          fromAccountId: "acc-checking",
          beneficiaryId: "ben-acme",
          amountCents: 999_999_999,
          reference: "Overdraft attempt",
          idempotencyKey: "idem-overdraft-1",
          stepUpChallengeId: overdraftChallenge.challengeId,
          stepUpResponseJson: auth.createAuthenticationResponse(overdraftChallenge.optionsJson),
        },
      },
      loginCookie,
    );
    assert.equal(overdraftRes.body.errors?.[0]?.extensions?.code, "INSUFFICIENT_FUNDS");
  });
});
