import NextAuth from "next-auth";
import SudapassProvider from "@/lib/auth/sudapass-provider";
import MockProvider from "@/lib/auth/mock-provider";
import { refreshAccessToken, revokeToken } from "@/lib/auth/sudapass-utils";
import { checkEmployeeEligibility } from "@/lib/services/employee";
import { authConfig } from "./auth.config";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,

  trustHost: true,

  providers: [
    ...(process.env.SUDAPASS_BASE_URL ? [SudapassProvider()] : []),
    MockProvider(),
  ],

  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60,
  },

  callbacks: {
    async jwt({ token, user, account, trigger }) {
      if (user && account) {
        if (account.provider === "mock-login") {
          return {
            ...token,
            sub: user.id,
            nationality_no: user.national_id,
            name: user.name,
            birthDate: user.birthDate,
            gender: user.gender,
            email: user.email,
            phone: user.phone,
            photo: user.image,
          };
        }

        return {
          ...token,
          sub: user.id,
          nationality_no: user.national_id,
          name: user.name,
          birthDate: user.birthDate,
          gender: user.gender,
          email: user.email,
          phone: user.phone,
          photo: user.image,
          access_token: account.access_token,
          refresh_token: account.refresh_token,
          expires_at: account.expires_at
            ? account.expires_at * 1000
            : Date.now() + 3600 * 1000,
        };
      }

      if (trigger === "update") {
        return { ...token, ...user };
      }

      const expiresAt = token.expires_at as number | undefined;
      const refreshToken = token.refresh_token as string | undefined;
      const retryCount =
        (token.refresh_retry_count as number | undefined) ?? 0;

      if (refreshToken && expiresAt && Date.now() >= expiresAt) {
        if (retryCount >= 2) {
          return {
            ...token,
            access_token: undefined,
            refresh_token: undefined,
            expires_at: undefined,
            error: "RefreshTokenError" as const,
          };
        }
        try {
          const refreshed = await refreshAccessToken(refreshToken);
          return {
            ...token,
            access_token: refreshed.access_token,
            refresh_token: refreshed.refresh_token,
            expires_at: Date.now() + refreshed.expires_in * 1000,
            error: undefined,
            refresh_retry_count: undefined,
          };
        } catch {
          return {
            ...token,
            access_token: undefined,
            error: "RefreshTokenError" as const,
            refresh_retry_count: retryCount + 1,
          };
        }
      }

      return token;
    },

    async session({ session, token }) {
      session.user = {
        ...session.user,
        sub: token.sub as string | undefined,
        nationality_no: token.nationality_no as string | undefined,
        name: (token.name as string) ?? "",
        birthDate: token.birthDate as string | undefined,
        gender: token.gender as string | undefined,
        email: (token.email as string) ?? "",
        phone: token.phone as string | undefined,
        photo: token.photo as string | undefined,
        access_token: token.access_token as string | undefined,
      };

      if (token.error) {
        session.error = token.error as "RefreshTokenError";
      }

      return session;
    },

    async signIn({ user }) {
      if (!user.national_id) {
        return "/not-eligible";
      }

      try {
        const eligible = await checkEmployeeEligibility(
          user.national_id
        );
        if (!eligible) {
          return "/not-eligible";
        }
      } catch {
        return "/not-eligible";
      }

      return true;
    },
  },

  events: {
    async signOut(message) {
      if ("token" in message && message.token?.refresh_token) {
        await revokeToken(message.token.refresh_token as string);
      }
    },
  },

  debug: process.env.NODE_ENV === "development",
});
