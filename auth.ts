import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { JWT } from "next-auth/jwt";

import { authConfig } from "@/auth.config";
import { loadActiveSessionUser } from "@/lib/auth/active-user";
import { OtpServiceError, redeemOtpSessionTicket } from "@/lib/auth/otp";

/**
 * Node-runtime Auth.js config.
 * JWT callback reloads role/isActive from DB on every session access so
 * privilege changes take effect immediately (zero-migration session freshness).
 * Edge middleware keeps using `auth.config.ts` without Prisma.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      id: "credentials",
      name: "OTP",
      credentials: {
        mobile: { label: "Mobile", type: "text" },
        otpChallengeId: { label: "OTP Challenge ID", type: "text" },
      },
      async authorize(credentials) {
        const mobile =
          typeof credentials?.mobile === "string" ? credentials.mobile : "";
        const otpChallengeId =
          typeof credentials?.otpChallengeId === "string"
            ? credentials.otpChallengeId
            : "";

        if (!mobile || !otpChallengeId) {
          return null;
        }

        try {
          const user = await redeemOtpSessionTicket(mobile, otpChallengeId);
          return {
            id: user.id,
            mobile: user.mobile,
            role: user.role,
            name: user.name,
          };
        } catch (error) {
          if (error instanceof OtpServiceError) {
            return null;
          }
          throw error;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }): Promise<JWT | null> {
      if (user) {
        token.id = user.id;
        token.mobile = user.mobile;
        token.role = user.role;
        token.name = user.name ?? null;
        return token;
      }

      if (!token.id) {
        return null;
      }

      const live = await loadActiveSessionUser(token.id);
      if (!live) {
        // Invalidate JWT immediately on deactivation / missing user.
        return null;
      }

      token.id = live.id;
      token.mobile = live.mobile;
      token.role = live.role;
      token.name = live.name;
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
});
