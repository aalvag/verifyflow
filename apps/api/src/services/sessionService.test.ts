import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createSessionToken,
  parseCookieHeader,
  verifySessionToken,
} from "./sessionService.js";

describe("sessionService", () => {
  it("signs and verifies a valid session token", () => {
    const now = 1_700_000_000_000;
    const token = createSessionToken({ id: "user-1", email: "demo@verifyflow.dev" }, now);
    const payload = verifySessionToken(token, now + 60_000);

    assert.ok(payload);
    assert.equal(payload.sub, "user-1");
    assert.equal(payload.email, "demo@verifyflow.dev");
  });

  it("rejects tampered tokens", () => {
    const token = createSessionToken({ id: "user-1", email: "demo@verifyflow.dev" });
    const [body, sig] = token.split(".");
    const tampered = `${body}x.${sig}`;
    assert.equal(verifySessionToken(tampered), null);
  });

  it("rejects expired tokens", () => {
    const now = 1_700_000_000_000;
    const token = createSessionToken({ id: "user-1", email: "demo@verifyflow.dev" }, now);
    const after25Hours = now + 25 * 60 * 60 * 1000;
    assert.equal(verifySessionToken(token, after25Hours), null);
  });

  it("parses cookie header values accurately", () => {
    const header = "other=1; vf_session=abc%2Edef; theme=light";
    assert.equal(parseCookieHeader(header, "vf_session"), "abc.def");
    assert.equal(parseCookieHeader(header, "missing"), null);
  });
});
