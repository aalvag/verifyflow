import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createApiApp } from "./app.js";

describe("VerifyFlow API", () => {
  it("responds with ok on health query", async () => {
    const app = createApiApp();
    const response = await app.fetch("http://localhost/graphql", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query: "{ health }" }),
    });

    assert.equal(response.status, 200);
    const payload = (await response.json()) as { data?: { health?: string } };
    assert.deepEqual(payload, { data: { health: "ok" } });
  });
});
