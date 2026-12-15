import { createSchema, createYoga } from "graphql-yoga";

export function createApiApp() {
  const schema = createSchema({
    typeDefs: /* GraphQL */ `
      type Query {
        """
        Service health check endpoint.
        """
        health: String!
      }
    `,
    resolvers: {
      Query: {
        health: () => "ok",
      },
    },
  });

  return createYoga({ schema, graphqlEndpoint: "/graphql" });
}
