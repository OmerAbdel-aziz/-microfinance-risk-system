import jwt from "jsonwebtoken";

const EXPIRY_SECONDS = 15 * 60; // 15 minutes

function getSecret(): string {
  const secret = process.env.BFF_JWT_SECRET;
  if (!secret) {
    throw new Error("BFF_JWT_SECRET environment variable is required");
  }
  return secret;
}

export function generateBffToken(userId: string, role: string): string {
  return jwt.sign({ sub: userId, role }, getSecret(), { expiresIn: EXPIRY_SECONDS });
}

export function verifyBffToken(token: string): { sub: string; role: string; exp: number } {
  try {
    const payload = jwt.verify(token, getSecret()) as { sub: string; role: string; exp: number };
    return payload;
  } catch (error: any) {
    if (error.name === "TokenExpiredError") {
      throw new Error("Token expired");
    }
    throw new Error("Invalid token");
  }
}
