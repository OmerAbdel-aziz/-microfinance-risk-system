import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/login",
    error: "/login",
  },

  callbacks: {
    authorized({ auth, request: _req }) {
      const isLoggedIn = !!auth?.user;

      const protectedPaths = [
        "/apply",
        "/applications",
        "/not-eligible",
        "/active-application",
      ];

      const pathname = _req.nextUrl.pathname;
      const isOnProtectedRoute = protectedPaths.some((route) =>
        pathname.startsWith(route)
      );

      if (isOnProtectedRoute && !isLoggedIn) {
        const loginUrl = new URL("/login", _req.nextUrl);
        return Response.redirect(loginUrl);
      }

      return true;
    },
  },

  providers: [],
} satisfies NextAuthConfig;
