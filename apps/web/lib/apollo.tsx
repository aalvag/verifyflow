"use client";

import { ApolloClient, gql, HttpLink, InMemoryCache } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";
import { useState, type ReactNode } from "react";

export const ACCOUNT_FIELDS_FRAGMENT = gql`
  fragment AccountFields on Account {
    id
    name
    maskedNumber
    currency
    balanceCents
  }
`;

export function formatCents(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

function makeApolloClient() {
  return new ApolloClient({
    link: new HttpLink({
      uri: "/graphql",
      credentials: "include",
    }),
    cache: new InMemoryCache(),
  });
}

export function ApolloAppProvider({ children }: { children: ReactNode }) {
  const [client] = useState(makeApolloClient);
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}
