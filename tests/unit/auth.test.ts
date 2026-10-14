import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword, signSession, verifySession } from "@/lib/auth/session";
import { encrypt, decrypt } from "@/lib/security/encryption";

describe("Authentication & Encryption Engine", () => {
  it("should securely hash and verify passwords", async () => {
    const raw = "SuperSecretPassword123!";
    const hashed = await hashPassword(raw);

    expect(hashed).not.toBe(raw);
    const valid = await verifyPassword(raw, hashed);
    expect(valid).toBe(true);

    const invalid = await verifyPassword("WrongPassword!", hashed);
    expect(invalid).toBe(false);
  });

  it("should sign and verify JWT session tokens", async () => {
    const payload = {
      userId: "user-uuid-1234",
      email: "demo@social.ai",
      name: "Arjun Mehta",
      workspaceId: "ws-uuid-5678",
      role: "OWNER",
    };

    const token = await signSession(payload);
    expect(token).toBeDefined();
    expect(typeof token).toBe("string");

    const decoded = await verifySession(token);
    expect(decoded).toBeDefined();
    expect(decoded?.userId).toBe(payload.userId);
    expect(decoded?.email).toBe(payload.email);
    expect(decoded?.role).toBe("OWNER");
  });

  it("should encrypt and decrypt sensitive social credentials", () => {
    const sensitiveToken = "eaab983948203948203984029384_meta_token";
    const encrypted = encrypt(sensitiveToken);

    expect(encrypted).not.toBe(sensitiveToken);
    expect(encrypted).toContain(":"); // Contains IV:AuthTag:Ciphertext format

    const decrypted = decrypt(encrypted);
    expect(decrypted).toBe(sensitiveToken);
  });
});
