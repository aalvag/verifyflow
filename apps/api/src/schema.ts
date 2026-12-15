import { createSchema } from "graphql-yoga";
import { AppError } from "./errors.js";
import {
  beginPasskeyLogin,
  beginPasskeyRegistration,
  beginTransferStepUp,
  finishPasskeyLogin,
  finishPasskeyRegistration,
  type WebAuthnConfig,
} from "./services/authService.js";
import {
  createTransfer,
  listAccounts,
  listBeneficiaries,
  listTransfers,
} from "./services/bankingService.js";
import { buildClearSessionCookie, buildSessionCookie } from "./services/sessionService.js";
import type { ApiStore, User } from "./store.js";

export interface GraphQLContext {
  store: ApiStore;
  user: User | null;
  webAuthnConfig: WebAuthnConfig;
  setCookies: string[];
}

function requireUser(ctx: GraphQLContext): User {
  if (!ctx.user) {
    throw new AppError("UNAUTHENTICATED", "Authentication required");
  }
  return ctx.user;
}

export function createApiSchema() {
  return createSchema<GraphQLContext>({
    typeDefs: /* GraphQL */ `
      """
      Authenticated user profile.
      """
      type User {
        id: ID!
        email: String!
        displayName: String!
      }

      """
      Bank or treasury account with balance in integer cents.
      """
      type Account {
        id: ID!
        name: String!
        maskedNumber: String!
        currency: String!
        balanceCents: Int!
      }

      """
      Saved transfer recipient.
      """
      type Beneficiary {
        id: ID!
        name: String!
        accountLabel: String!
        currency: String!
      }

      """
      Completed payment transfer record.
      """
      type Transfer {
        id: ID!
        fromAccountId: ID!
        beneficiaryId: ID!
        beneficiaryName: String!
        amountCents: Int!
        currency: String!
        reference: String!
        status: String!
        createdAt: String!
      }

      """
      Single-use WebAuthn challenge and serialized options JSON.
      """
      type WebAuthnChallengePayload {
        challengeId: ID!
        optionsJson: String!
      }

      """
      Authentication response returning the active user.
      """
      type AuthPayload {
        user: User!
      }

      """
      Result of creating a transfer, including updated source account balance.
      """
      type CreateTransferPayload {
        transfer: Transfer!
        updatedAccount: Account!
      }

      """
      Input required to execute a step-up verified transfer.
      """
      input CreateTransferInput {
        fromAccountId: ID!
        beneficiaryId: ID!
        amountCents: Int!
        reference: String!
        idempotencyKey: String!
        stepUpChallengeId: ID!
        stepUpResponseJson: String!
      }

      type Query {
        """
        Service health check endpoint.
        """
        health: String!

        """
        Currently authenticated user, or null when signed out.
        """
        me: User

        """
        Accounts belonging to the authenticated user.
        """
        accounts: [Account!]!

        """
        Beneficiaries available to the authenticated user.
        """
        beneficiaries: [Beneficiary!]!

        """
        Transfer history for the authenticated user, newest first.
        """
        transfers: [Transfer!]!
      }

      type Mutation {
        """
        Starts passkey registration for the seeded demo user.
        """
        beginPasskeyRegistration: WebAuthnChallengePayload!

        """
        Completes passkey registration and sets an HttpOnly session cookie.
        """
        finishPasskeyRegistration(challengeId: ID!, responseJson: String!): AuthPayload!

        """
        Starts passkey authentication for the seeded demo user.
        """
        beginPasskeyLogin: WebAuthnChallengePayload!

        """
        Completes passkey authentication and sets an HttpOnly session cookie.
        """
        finishPasskeyLogin(challengeId: ID!, responseJson: String!): AuthPayload!

        """
        Clears the current HttpOnly session cookie.
        """
        logout: Boolean!

        """
        Starts WebAuthn step-up verification (userVerification: required) before a transfer.
        """
        beginTransferStepUp: WebAuthnChallengePayload!

        """
        Creates a transfer after verifying passkey step-up confirmation.
        """
        createTransfer(input: CreateTransferInput!): CreateTransferPayload!
      }
    `,
    resolvers: {
      Query: {
        health: () => "ok",
        me: (_parent, _args, ctx) => ctx.user,
        accounts: (_parent, _args, ctx) => {
          const user = requireUser(ctx);
          return listAccounts(ctx.store, user.id);
        },
        beneficiaries: (_parent, _args, ctx) => {
          const user = requireUser(ctx);
          return listBeneficiaries(ctx.store, user.id);
        },
        transfers: (_parent, _args, ctx) => {
          const user = requireUser(ctx);
          return listTransfers(ctx.store, user.id);
        },
      },
      Mutation: {
        beginPasskeyRegistration: (_parent, _args, ctx) =>
          beginPasskeyRegistration(ctx.store, ctx.webAuthnConfig),
        finishPasskeyRegistration: async (_parent, args, ctx) => {
          const { user, sessionToken } = await finishPasskeyRegistration(
            ctx.store,
            args.challengeId,
            args.responseJson,
            ctx.webAuthnConfig,
          );
          ctx.setCookies.push(buildSessionCookie(sessionToken));
          return { user };
        },
        beginPasskeyLogin: (_parent, _args, ctx) =>
          beginPasskeyLogin(ctx.store, ctx.webAuthnConfig),
        finishPasskeyLogin: async (_parent, args, ctx) => {
          const { user, sessionToken } = await finishPasskeyLogin(
            ctx.store,
            args.challengeId,
            args.responseJson,
            ctx.webAuthnConfig,
          );
          ctx.setCookies.push(buildSessionCookie(sessionToken));
          return { user };
        },
        logout: (_parent, _args, ctx) => {
          ctx.setCookies.push(buildClearSessionCookie());
          return true;
        },
        beginTransferStepUp: (_parent, _args, ctx) => {
          const user = requireUser(ctx);
          return beginTransferStepUp(ctx.store, user.id, ctx.webAuthnConfig);
        },
        createTransfer: (_parent, args, ctx) => {
          const user = requireUser(ctx);
          return createTransfer(
            ctx.store,
            {
              userId: user.id,
              ...args.input,
            },
            ctx.webAuthnConfig,
          );
        },
      },
    },
  });
}
