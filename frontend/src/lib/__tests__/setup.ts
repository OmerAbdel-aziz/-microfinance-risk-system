import { afterEach } from "vitest";

process.env.BFF_JWT_SECRET = "test-secret-for-testing-only";
process.env.BACKEND_URL = "http://localhost:8080";

afterEach(() => {
  vi.restoreAllMocks();
});
