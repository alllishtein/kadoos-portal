import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { authConfig } from "@/auth.config";
import { OtpServiceError, redeemOtpSessionTicket } from "@/lib/auth/otp";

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
});
