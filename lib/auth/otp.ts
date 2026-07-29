import { createHash, randomInt } from "crypto";

import { Role } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { getSmsProvider } from "@/lib/providers/sms";
import { consoleSmsProvider } from "@/lib/providers/sms/console";
import {
  deliverMelipayamakOtp,
  isMelipayamakDedicatedOtpConfigured,
  isMelipayamakOtpConsoleConfigured,
} from "@/lib/providers/sms/melipayamak-otp";
import { SmsProviderError } from "@/lib/providers/sms/types";
import { assertIranMobile } from "@/lib/utils/mobile";

const OTP_LENGTH = 6;
const OTP_TTL_MS = 5 * 60 * 1000;
const MAX_VERIFY_ATTEMPTS = 5;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_REQUESTS_PER_HOUR = 5;
const SESSION_TICKET_WINDOW_MS = 60 * 1000;
const SESSION_ISSUED_MARKER = "SESSION_ISSUED";

export type OtpServiceErrorCode =
  | "INVALID_MOBILE"
  | "RATE_LIMITED"
  | "OTP_INVALID"
  | "OTP_EXPIRED"
  | "OTP_MAX_ATTEMPTS"
  | "USER_INACTIVE"
  | "SESSION_TICKET_INVALID";

export class OtpServiceError extends Error {
  constructor(public readonly code: OtpServiceErrorCode) {
    super(code);
    this.name = "OtpServiceError";
  }
}

function getPepper(): string {
  const secret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET is not configured");
  }
  return secret;
}

function hashOtp(mobile: string, code: string): string {
  return createHash("sha256")
    .update(`${getPepper()}:${mobile}:${code}`)
    .digest("hex");
}

function generateOtpCode(): string {
  const max = 10 ** OTP_LENGTH;
  return randomInt(0, max).toString().padStart(OTP_LENGTH, "0");
}

function resolveOtpTemplateId(): number | undefined {
  const raw = process.env.MELIPAYAMAK_OTP_BODY_ID?.trim();
  if (!raw) return undefined;
  const id = Number(raw);
  return Number.isFinite(id) && id > 0 ? id : undefined;
}

function isMelipayamakServiceLineConfigured(): boolean {
  const provider = (process.env.SMS_PROVIDER ?? "").trim().toLowerCase();
  const sender = (process.env.SMS_SENDER_NUMBER ?? "").replace(/\D/g, "");
  return provider === "melipayamak" && sender.startsWith("5000");
}

function otpConsoleFallbackEnabled(): boolean {
  return process.env.SMS_OTP_CONSOLE_FALLBACK?.trim().toLowerCase() === "true";
}

/**
 * Local `next dev` (and any non-production runtime) always prints OTP to the
 * server console. Production VPS (`NODE_ENV=production`) uses real SMS gateways.
 * Melipayamak keys in a local `.env` must not send live SMS during development.
 */
export function isOtpDevConsoleMode(): boolean {
  return process.env.NODE_ENV !== "production";
}

function otpConsolePayload(mobile: string, code: string) {
  return { to: mobile, body: `کد ورود کادوس: ${code}` };
}

async function deliverOtpViaConsole(mobile: string, code: string): Promise<void> {
  console.info(
    `[otp] delivering via provider=console (dev) templateId=none to=${mobile}`,
  );
  await consoleSmsProvider.send(otpConsolePayload(mobile, code));
}

async function deliverOtpSms(mobile: string, code: string): Promise<void> {
  const sms = getSmsProvider();
  const templateId = resolveOtpTemplateId();
  const payload =
    templateId != null
      ? {
          ...otpConsolePayload(mobile, code),
          templateId,
          templateArgs: [code],
        }
      : otpConsolePayload(mobile, code);

  console.info(
    `[otp] delivering via provider=${sms.name} templateId=${templateId ?? "none"} to=${mobile}`,
  );

  try {
    await sms.send(payload);
  } catch (error) {
    if (
      otpConsoleFallbackEnabled() &&
      error instanceof SmsProviderError
    ) {
      console.warn(
        "[otp] SMS provider failed; SMS_OTP_CONSOLE_FALLBACK=true — printing OTP to server console",
        error.message,
      );
      await consoleSmsProvider.send(payload);
      return;
    }
    throw error;
  }
}

async function obtainOtpCode(mobile: string): Promise<string> {
  if (isOtpDevConsoleMode()) {
    const code = generateOtpCode();
    await deliverOtpViaConsole(mobile, code);
    return code;
  }

  if (isMelipayamakOtpConsoleConfigured()) {
    return deliverMelipayamakOtp(mobile, resolveOtpTemplateId());
  }

  if (isMelipayamakDedicatedOtpConfigured()) {
    return deliverMelipayamakOtp(mobile);
  }

  const code = generateOtpCode();
  await deliverOtpSms(mobile, code);
  return code;
}

export async function requestOtp(rawMobile: string): Promise<{ expiresAt: Date }> {
  let mobile: string;
  try {
    mobile = assertIranMobile(rawMobile);
  } catch {
    throw new OtpServiceError("INVALID_MOBILE");
  }

  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const recentCount = await prisma.otpChallenge.count({
    where: { mobile, createdAt: { gte: oneHourAgo } },
  });
  if (recentCount >= MAX_REQUESTS_PER_HOUR) {
    throw new OtpServiceError("RATE_LIMITED");
  }

  const latest = await prisma.otpChallenge.findFirst({
    where: { mobile },
    orderBy: { createdAt: "desc" },
  });
  if (latest && Date.now() - latest.createdAt.getTime() < RESEND_COOLDOWN_MS) {
    throw new OtpServiceError("RATE_LIMITED");
  }

  if (
    !isOtpDevConsoleMode() &&
    !isMelipayamakDedicatedOtpConfigured() &&
    isMelipayamakServiceLineConfigured() &&
    !resolveOtpTemplateId() &&
    !otpConsoleFallbackEnabled()
  ) {
    throw new SmsProviderError(
      "برای خط خدماتی 5000 باید MELIPAYAMAK_OTP_BODY_ID یا MELIPAYAMAK_OTP_TOKEN را در .env تنظیم کنید",
      "permanent",
      "CONFIG",
    );
  }

  const expiresAt = new Date(Date.now() + OTP_TTL_MS);
  const code = await obtainOtpCode(mobile);

  await prisma.otpChallenge.create({
    data: {
      mobile,
      codeHash: hashOtp(mobile, code),
      expiresAt,
    },
  });

  return { expiresAt };
}

/**
 * Verify OTP, mark challenge consumed, ensure User exists.
 * Returns challenge id as a one-time Auth.js credentials ticket.
 */
export async function verifyOtpAndEnsureUser(
  rawMobile: string,
  code: string,
): Promise<{
  challengeId: string;
  user: { id: string; mobile: string; role: Role; name: string | null };
}> {
  let mobile: string;
  try {
    mobile = assertIranMobile(rawMobile);
  } catch {
    throw new OtpServiceError("INVALID_MOBILE");
  }

  const challenge = await prisma.otpChallenge.findFirst({
    where: {
      mobile,
      consumedAt: null,
      codeHash: { not: SESSION_ISSUED_MARKER },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!challenge) {
    throw new OtpServiceError("OTP_INVALID");
  }

  if (challenge.expiresAt.getTime() < Date.now()) {
    throw new OtpServiceError("OTP_EXPIRED");
  }

  if (challenge.attempts >= MAX_VERIFY_ATTEMPTS) {
    throw new OtpServiceError("OTP_MAX_ATTEMPTS");
  }

  const expected = hashOtp(mobile, code.trim());
  if (expected !== challenge.codeHash) {
    await prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { attempts: { increment: 1 } },
    });
    throw new OtpServiceError("OTP_INVALID");
  }

  await prisma.otpChallenge.update({
    where: { id: challenge.id },
    data: { consumedAt: new Date() },
  });

  let user = await prisma.user.findUnique({ where: { mobile } });

  if (!user) {
    user = await prisma.user.create({
      data: {
        mobile,
        role: Role.EXTERNAL_USER,
        isActive: true,
      },
    });
  }

  if (!user.isActive) {
    throw new OtpServiceError("USER_INACTIVE");
  }

  await prisma.otpChallenge.update({
    where: { id: challenge.id },
    data: { userId: user.id },
  });

  return {
    challengeId: challenge.id,
    user: {
      id: user.id,
      mobile: user.mobile,
      role: user.role,
      name: user.name,
    },
  };
}

/**
 * Redeem a freshly consumed OTP challenge as an Auth.js credentials ticket.
 * Marks the challenge so it cannot be reused for another sign-in.
 */
export async function redeemOtpSessionTicket(
  rawMobile: string,
  challengeId: string,
): Promise<{ id: string; mobile: string; role: Role; name: string | null }> {
  let mobile: string;
  try {
    mobile = assertIranMobile(rawMobile);
  } catch {
    throw new OtpServiceError("INVALID_MOBILE");
  }

  const challenge = await prisma.otpChallenge.findFirst({
    where: {
      id: challengeId,
      mobile,
      consumedAt: { not: null },
    },
  });

  if (!challenge || !challenge.consumedAt) {
    throw new OtpServiceError("SESSION_TICKET_INVALID");
  }

  if (challenge.codeHash === SESSION_ISSUED_MARKER) {
    throw new OtpServiceError("SESSION_TICKET_INVALID");
  }

  if (
    Date.now() - challenge.consumedAt.getTime() >
    SESSION_TICKET_WINDOW_MS
  ) {
    throw new OtpServiceError("SESSION_TICKET_INVALID");
  }

  const user = await prisma.user.findUnique({ where: { mobile } });
  if (!user || !user.isActive) {
    throw new OtpServiceError(
      !user ? "SESSION_TICKET_INVALID" : "USER_INACTIVE",
    );
  }

  await prisma.otpChallenge.update({
    where: { id: challenge.id },
    data: { codeHash: SESSION_ISSUED_MARKER },
  });

  return {
    id: user.id,
    mobile: user.mobile,
    role: user.role,
    name: user.name,
  };
}
