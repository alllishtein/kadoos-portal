import { z } from "zod";

export const otpRequestSchema = z.object({
  mobile: z.string().min(10).max(16),
});

export const otpVerifySchema = z.object({
  mobile: z.string().min(10).max(16),
  code: z.string().min(4).max(8),
  callbackUrl: z.string().optional(),
});

export type OtpRequestInput = z.infer<typeof otpRequestSchema>;
export type OtpVerifyInput = z.infer<typeof otpVerifySchema>;
