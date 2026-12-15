import { createYoga, type Plugin } from "graphql-yoga";
import { createApiSchema, type GraphQLContext } from "./schema.js";
import { getWebAuthnConfig, type WebAuthnConfig } from "./services/authService.js";
import {
  parseCookieHeader,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "./services/sessionService.js";
import { createStore, type ApiStore } from "./store.js";

export interface CreateApiAppOptions {
  store?: ApiStore;
  webAuthnConfig?: WebAuthnConfig;
}

const setCookiePlugin: Plugin<GraphQLContext> = {
  onResponse({ response, serverContext }) {
    const cookies = (serverContext as Partial<GraphQLContext> | undefined)?.setCookies;
    if (cookies) {
      for (const cookie of cookies) {
        response.headers.append("Set-Cookie", cookie);
      }
    }
  },
};

export function createApiApp(options: CreateApiAppOptions = {}) {
  const store = options.store ?? createStore();
  const webAuthnConfig = options.webAuthnConfig ?? getWebAuthnConfig();
  const schema = createApiSchema();

  return createYoga<GraphQLContext>({
    schema,
    graphqlEndpoint: "/graphql",
    plugins: [setCookiePlugin],
    context: ({ request }) => {
      const token = parseCookieHeader(request.headers.get("cookie"), SESSION_COOKIE_NAME);
      const session = token ? verifySessionToken(token) : null;
      const user = session ? (store.users.get(session.sub) ?? null) : null;

      return {
        store,
        user,
        webAuthnConfig,
        setCookies: [],
      };
    },
  });
}
