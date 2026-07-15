import type { NextAuthConfig } from "next-auth";

/**
 * Edge-compatible Auth.js config (no Prisma / Node-only imports).
 * Full Credentials provider is added in `auth.ts`.
 */
export const authConfig = {
  providers: [],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.mobile = user.mobile;
        token.role = user.role;
        token.name = user.name ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.mobile = token.mobile;
      session.user.role = token.role;
      session.user.name = token.name ?? null;
      return session;
    },
  },
  trustHost: true,
} satisfies NextAuthConfig;
