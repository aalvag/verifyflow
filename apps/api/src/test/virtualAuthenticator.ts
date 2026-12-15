import { createHash, createSign, generateKeyPairSync, randomBytes, type KeyObject } from "node:crypto";

/**
 * Minimal ES256 (P-256) virtual WebAuthn authenticator for integration tests.
 * Produces real COSE keys, attestationObject ("none"), and ECDSA signatures
 * verified by @simplewebauthn/server.
 */
export class VirtualAuthenticator {
  readonly credentialId: Buffer;
  readonly credentialIdBase64Url: string;
  private readonly privateKey: KeyObject;
  private readonly cosePublicKey: Buffer;
  private signCount = 0;

  constructor() {
    this.credentialId = randomBytes(32);
    this.credentialIdBase64Url = this.credentialId.toString("base64url");

    const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
    this.privateKey = privateKey;

    const jwk = publicKey.export({ format: "jwk" }) as { x: string; y: string };
    const x = Buffer.from(jwk.x, "base64url");
    const y = Buffer.from(jwk.y, "base64url");

    // COSE EC2 P-256 key: { 1: 2, 3: -7, -1: 1, -2: x(32), -3: y(32) }
    this.cosePublicKey = Buffer.concat([
      Buffer.from([0xa5]), // map(5)
      Buffer.from([0x01, 0x02]), // 1: 2 (EC2)
      Buffer.from([0x03, 0x26]), // 3: -7 (ES256)
      Buffer.from([0x20, 0x01]), // -1: 1 (P-256)
      Buffer.from([0x21, 0x58, 0x20]), // -2: bytes(32)
      x,
      Buffer.from([0x22, 0x58, 0x20]), // -3: bytes(32)
      y,
    ]);
  }

  createRegistrationResponse(optionsJson: string, origin = "http://localhost:3000", rpId = "localhost") {
    const options = JSON.parse(optionsJson) as { challenge: string };
    const clientDataJSON = Buffer.from(
      JSON.stringify({
        type: "webauthn.create",
        challenge: options.challenge,
        origin,
        crossOrigin: false,
      }),
      "utf8",
    );

    const rpIdHash = createHash("sha256").update(rpId).digest();
    const flags = Buffer.from([0x45]); // UP (0x01) | UV (0x04) | AT (0x40)
    const counter = Buffer.alloc(4);
    counter.writeUInt32BE(++this.signCount, 0);

    const aaguid = Buffer.alloc(16, 0);
    const credIdLen = Buffer.alloc(2);
    credIdLen.writeUInt16BE(this.credentialId.length, 0);

    const authData = Buffer.concat([
      rpIdHash,
      flags,
      counter,
      aaguid,
      credIdLen,
      this.credentialId,
      this.cosePublicKey,
    ]);

    // CBOR map: { "fmt": "none", "attStmt": {}, "authData": bstr }
    const authDataLenHeader =
      authData.length < 256
        ? Buffer.from([0x58, authData.length])
        : Buffer.from([0x59, (authData.length >> 8) & 0xff, authData.length & 0xff]);

    const attestationObject = Buffer.concat([
      Buffer.from([0xa3]), // map(3)
      Buffer.from([0x63]),
      Buffer.from("fmt", "utf8"),
      Buffer.from([0x64]),
      Buffer.from("none", "utf8"),
      Buffer.from([0x67]),
      Buffer.from("attStmt", "utf8"),
      Buffer.from([0xa0]), // empty map
      Buffer.from([0x68]),
      Buffer.from("authData", "utf8"),
      authDataLenHeader,
      authData,
    ]);

    return JSON.stringify({
      id: this.credentialIdBase64Url,
      rawId: this.credentialIdBase64Url,
      type: "public-key",
      response: {
        clientDataJSON: clientDataJSON.toString("base64url"),
        attestationObject: attestationObject.toString("base64url"),
        transports: ["internal"],
      },
      clientExtensionResults: {},
    });
  }

  createAuthenticationResponse(
    optionsJson: string,
    {
      origin = "http://localhost:3000",
      rpId = "localhost",
      userVerified = true,
    }: { origin?: string; rpId?: string; userVerified?: boolean } = {},
  ) {
    const options = JSON.parse(optionsJson) as { challenge: string };
    const clientDataJSON = Buffer.from(
      JSON.stringify({
        type: "webauthn.get",
        challenge: options.challenge,
        origin,
        crossOrigin: false,
      }),
      "utf8",
    );

    const rpIdHash = createHash("sha256").update(rpId).digest();
    const flags = Buffer.from([userVerified ? 0x05 : 0x01]); // UP | (UV if true)
    const counter = Buffer.alloc(4);
    counter.writeUInt32BE(++this.signCount, 0);
    const authenticatorData = Buffer.concat([rpIdHash, flags, counter]);

    const clientDataHash = createHash("sha256").update(clientDataJSON).digest();
    const signedData = Buffer.concat([authenticatorData, clientDataHash]);
    const signature = createSign("SHA256").update(signedData).sign(this.privateKey);

    return JSON.stringify({
      id: this.credentialIdBase64Url,
      rawId: this.credentialIdBase64Url,
      type: "public-key",
      response: {
        clientDataJSON: clientDataJSON.toString("base64url"),
        authenticatorData: authenticatorData.toString("base64url"),
        signature: signature.toString("base64url"),
      },
      clientExtensionResults: {},
    });
  }
}
