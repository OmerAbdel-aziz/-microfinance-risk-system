import { betterAuth } from "better-auth";
import { Pool } from "pg";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8080";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET!,
  database: new Pool({
    connectionString: process.env.DATABASE_URL,
  }),
  emailAndPassword: {
    enabled: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "BORROWER",
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          try {
            await fetch(`${BACKEND_URL}/api/v1/users`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                email: user.email,
                name: user.name || user.email.split("@")[0],
                betterAuthId: user.id,
              }),
            });
          } catch (error) {
            console.error("[better-auth] Failed to sync user to backend:", error);
          }
        },
      },
    },
  },
});
