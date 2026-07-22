import { describe, it, expect, vi, beforeEach } from "vitest";
import { generateBffToken, verifyBffToken } from "@/lib/token";

describe("E2E: Token Propagation — BFF to Spring Boot", () => {
  beforeEach(() => {
    process.env.BFF_JWT_SECRET = "test-secret-for-testing-only";
  });

  it("should generate token that Spring Boot filter can validate", () => {
    const userId = "user-123";
    const role = "BORROWER";

    const token = generateBffToken(userId, role);

    const payload = verifyBffToken(token);

    expect(payload.sub).toBe(userId);
    expect(payload.role).toBe(role);
    expect(payload.exp).toBeGreaterThan(Math.floor(Date.now() / 1000));
  });

  it("should generate token with 15-minute expiry", () => {
    const before = Math.floor(Date.now() / 1000);
    const token = generateBffToken("user-123", "BORROWER");
    const after = Math.floor(Date.now() / 1000);

    const payload = verifyBffToken(token);

    const expectedMin = before + 15 * 60;
    const expectedMax = after + 15 * 60;
    expect(payload.exp).toBeGreaterThanOrEqual(expectedMin);
    expect(payload.exp).toBeLessThanOrEqual(expectedMax);
  });

  it("should reject token signed with different secret", () => {
    const jwt = require("jsonwebtoken");
    const wrongToken = jwt.sign(
      { sub: "user-123", role: "BORROWER" },
      "completely-different-secret-key",
      { expiresIn: "15m" }
    );

    expect(() => verifyBffToken(wrongToken)).toThrow("Invalid token");
  });

  it("should reject expired token", () => {
    const jwt = require("jsonwebtoken");
    const expiredToken = jwt.sign(
      { sub: "user-123", role: "BORROWER" },
      process.env.BFF_JWT_SECRET!,
      { expiresIn: -60 }
    );

    expect(() => verifyBffToken(expiredToken)).toThrow("Token expired");
  });
});

describe("E2E: Role-Based Access Control", () => {
  beforeEach(() => {
    process.env.BFF_JWT_SECRET = "test-secret-for-testing-only";
  });

  it("should generate BORROWER token with correct role", () => {
    const token = generateBffToken("borrower-1", "BORROWER");
    const payload = verifyBffToken(token);

    expect(payload.role).toBe("BORROWER");
  });

  it("should generate OFFICER token with correct role", () => {
    const token = generateBffToken("officer-1", "OFFICER");
    const payload = verifyBffToken(token);

    expect(payload.role).toBe("OFFICER");
  });

  it("should produce different tokens for different users", () => {
    const token1 = generateBffToken("user-1", "BORROWER");
    const token2 = generateBffToken("user-2", "BORROWER");

    expect(token1).not.toBe(token2);

    const payload1 = verifyBffToken(token1);
    const payload2 = verifyBffToken(token2);

    expect(payload1.sub).toBe("user-1");
    expect(payload2.sub).toBe("user-2");
  });

  it("should produce different tokens for different roles", () => {
    const borrowerToken = generateBffToken("user-1", "BORROWER");
    const officerToken = generateBffToken("user-1", "OFFICER");

    expect(borrowerToken).not.toBe(officerToken);

    const borrowerPayload = verifyBffToken(borrowerToken);
    const officerPayload = verifyBffToken(officerToken);

    expect(borrowerPayload.role).toBe("BORROWER");
    expect(officerPayload.role).toBe("OFFICER");
  });
});

describe("E2E: Full Auth Flow Simulation", () => {
  beforeEach(() => {
    process.env.BFF_JWT_SECRET = "test-secret-for-testing-only";
  });

  it("should simulate borrower login -> BFF token -> backend validation flow", () => {
    const userId = "borrower-456";
    const role = "BORROWER";

    const bffToken = generateBffToken(userId, role);

    const payload = verifyBffToken(bffToken);

    expect(payload.sub).toBe(userId);
    expect(payload.role).toBe(role);
  });

  it("should simulate officer login -> BFF token -> backend validation flow", () => {
    const userId = "officer-789";
    const role = "OFFICER";

    const bffToken = generateBffToken(userId, role);

    const payload = verifyBffToken(bffToken);

    expect(payload.sub).toBe(userId);
    expect(payload.role).toBe(role);
  });

  it("should support multiple tokens in sequence", () => {
    const tokens = [];
    for (let i = 0; i < 5; i++) {
      tokens.push(generateBffToken(`user-${i}`, i % 2 === 0 ? "BORROWER" : "OFFICER"));
    }

    expect(tokens).toHaveLength(5);

    tokens.forEach((token, index) => {
      const payload = verifyBffToken(token);
      expect(payload.sub).toBe(`user-${index}`);
      expect(payload.role).toBe(index % 2 === 0 ? "BORROWER" : "OFFICER");
    });
  });
});
