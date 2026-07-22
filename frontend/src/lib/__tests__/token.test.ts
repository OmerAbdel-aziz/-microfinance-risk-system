import { describe, it, expect, beforeEach } from "vitest";
import { generateBffToken, verifyBffToken } from "@/lib/token";

describe("generateBffToken", () => {
  it("should generate a valid JWT token", () => {
    const userId = "user-123";
    const role = "BORROWER";

    const token = generateBffToken(userId, role);

    expect(token).toBeDefined();
    expect(typeof token).toBe("string");
    expect(token.split(".")).toHaveLength(3);
  });

  it("should include userId as subject claim", () => {
    const userId = "user-abc-123";
    const role = "BORROWER";

    const token = generateBffToken(userId, role);
    const payload = verifyBffToken(token);

    expect(payload.sub).toBe(userId);
  });

  it("should include role claim", () => {
    const userId = "user-123";
    const role = "OFFICER";

    const token = generateBffToken(userId, role);
    const payload = verifyBffToken(token);

    expect(payload.role).toBe("OFFICER");
  });

  it("should set expiration to 15 minutes", () => {
    const userId = "user-123";
    const role = "BORROWER";
    const now = Math.floor(Date.now() / 1000);

    const token = generateBffToken(userId, role);
    const payload = verifyBffToken(token);

    const expectedExpiry = now + 15 * 60;
    expect(payload.exp).toBeGreaterThanOrEqual(expectedExpiry - 5);
    expect(payload.exp).toBeLessThanOrEqual(expectedExpiry + 5);
  });
});

describe("verifyBffToken", () => {
  it("should return decoded payload for valid token", () => {
    const token = generateBffToken("user-123", "BORROWER");

    const payload = verifyBffToken(token);

    expect(payload).toMatchObject({
      sub: "user-123",
      role: "BORROWER",
    });
  });

  it("should throw error for expired token", () => {
    const jwt = require("jsonwebtoken");
    const secret = process.env.BFF_JWT_SECRET!;
    const expiredToken = jwt.sign(
      { sub: "user-123", role: "BORROWER" },
      secret,
      { expiresIn: -10 }
    );

    expect(() => verifyBffToken(expiredToken)).toThrow("Token expired");
  });

  it("should throw error for invalid signature", () => {
    const invalidToken =
      "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyLTEyMyJ9.wrong-signature";

    expect(() => verifyBffToken(invalidToken)).toThrow("Invalid token");
  });

  it("should throw error for malformed token", () => {
    expect(() => verifyBffToken("not-a-jwt")).toThrow("Invalid token");
  });
});

describe("JWT Secret Configuration", () => {
  it("should use BFF_JWT_SECRET from environment", () => {
    process.env.BFF_JWT_SECRET = "test-secret";

    const token = generateBffToken("user-123", "BORROWER");

    expect(token).toBeDefined();
    const payload = verifyBffToken(token);
    expect(payload.sub).toBe("user-123");
  });

  it("should throw error when BFF_JWT_SECRET is not set", () => {
    delete process.env.BFF_JWT_SECRET;

    expect(() => generateBffToken("user-123", "BORROWER")).toThrow(
      "BFF_JWT_SECRET environment variable is required"
    );
  });
});
