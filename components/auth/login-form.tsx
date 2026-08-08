"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useRef, useState, type FormEvent } from "react";

import { useOtpCodeAutofill } from "@/components/auth/use-otp-code-autofill";
import { Alert } from "@/components/ui/alert";
import { CompanyLogo } from "@/components/brand/company-logo";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { SectionHeader } from "@/components/ui/section-header";
import { cn } from "@/lib/utils/cn";
import { isValidIranMobile, normalizeMobile } from "@/lib/utils/mobile";
import { safeCallbackUrl } from "@/lib/utils/safe-callback-url";

type Phase = "mobile" | "methods" | "otp_verify" | "password";
type Method = "otp" | "password";

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_MOBILE: "شماره موبایل معتبر نیست.",
  RATE_LIMITED: "تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.",
  OTP_INVALID: "کد واردشده نادرست است.",
  OTP_EXPIRED: "کد منقضی شده است. دوباره درخواست دهید.",
  OTP_MAX_ATTEMPTS: "تعداد تلاش‌ها تمام شد. کد جدید بگیرید.",
  USER_INACTIVE: "حساب کاربری غیرفعال است.",
  INVALID_CREDENTIALS: "شماره یا رمز عبور نادرست است.",
  PASSWORD_DISABLED: "ورود با رمز برای این حساب فعال نیست.",
  AUTH_FAILED: "ایجاد نشست ناموفق بود. دوباره تلاش کنید.",
  VALIDATION_ERROR: "اطلاعات واردشده نامعتبر است.",
  INVALID_JSON: "درخواست نامعتبر است.",
  INTERNAL_ERROR: "خطای سرور. لطفاً دوباره تلاش کنید.",
  SMS_DELIVERY_FAILED:
    "ارسال پیامک ناموفق بود. تنظیمات پیامک یا اعتبار سامانه را بررسی کنید.",
  SMS_NOT_CONFIGURED:
    "تنظیمات پیامک ملی‌پیامک ناقص است. MELIPAYAMAK_USERNAME، MELIPAYAMAK_PANEL_API_KEY و MELIPAYAMAK_OTP_BODY_ID را در .env بررسی کنید.",
};

function mapError(code: string | undefined): string {
  if (!code) return ERROR_MESSAGES.INTERNAL_ERROR;
  return ERROR_MESSAGES[code] ?? "خطایی رخ داد. دوباره تلاش کنید.";
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(
    searchParams.get("callbackUrl") ?? undefined,
  );

  const [phase, setPhase] = useState<Phase>("mobile");
  const [method, setMethod] = useState<Method>("otp");
  const [passwordAvailable, setPasswordAvailable] = useState(false);
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [serverError, setServerError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState<string | undefined>();
  const otpInputRef = useRef<HTMLInputElement>(null);
  const applyOtpCode = useCallback((next: string) => {
    setCode(next);
    setFieldError(undefined);
  }, []);
  useOtpCodeAutofill(phase === "otp_verify", otpInputRef, applyOtpCode);

  function resetToMobile() {
    setPhase("mobile");
    setMethod("otp");
    setPasswordAvailable(false);
    setCode("");
    setPassword("");
    setFieldError(undefined);
    setServerError(undefined);
    setInfo(undefined);
  }

  async function requestOtpForMobile(normalized: string) {
    const response = await fetch("/api/auth/otp/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile: normalized }),
    });
    const data = (await response.json()) as { ok?: boolean; error?: string };
    if (!response.ok || !data.ok) {
      setServerError(mapError(data.error));
      return false;
    }
    setInfo(
      process.env.NODE_ENV === "production"
        ? "کد تأیید ارسال شد."
        : "کد تأیید در ترمینال سرور (console) چاپ شد.",
    );
    setPhase("otp_verify");
    return true;
  }

  async function onSubmitMobile(event: FormEvent) {
    event.preventDefault();
    setServerError(undefined);
    setInfo(undefined);

    const normalized = normalizeMobile(mobile);
    if (!isValidIranMobile(normalized)) {
      setFieldError("شماره را به صورت 09xxxxxxxxx وارد کنید.");
      return;
    }

    setFieldError(undefined);
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: normalized }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        passwordAvailable?: boolean;
        mobile?: string;
      };

      if (!response.ok || !data.ok) {
        setServerError(mapError(data.error));
        return;
      }

      const resolvedMobile = data.mobile ?? normalized;
      setMobile(resolvedMobile);
      const canPassword = Boolean(data.passwordAvailable);
      setPasswordAvailable(canPassword);
      setMethod("otp");

      if (canPassword) {
        setPhase("methods");
      } else {
        // No password entitlement → OTP only; send code immediately.
        await requestOtpForMobile(resolvedMobile);
      }
    } catch {
      setServerError(ERROR_MESSAGES.INTERNAL_ERROR);
    } finally {
      setLoading(false);
    }
  }

  async function onChooseOtp() {
    setServerError(undefined);
    setInfo(undefined);
    setMethod("otp");
    setLoading(true);
    try {
      await requestOtpForMobile(mobile);
    } catch {
      setServerError(ERROR_MESSAGES.INTERNAL_ERROR);
    } finally {
      setLoading(false);
    }
  }

  function onChoosePassword() {
    setMethod("password");
    setPhase("password");
    setCode("");
    setPassword("");
    setServerError(undefined);
    setInfo(undefined);
    setFieldError(undefined);
  }

  async function onVerifyOtp(event: FormEvent) {
    event.preventDefault();
    setServerError(undefined);
    setInfo(undefined);

    const trimmed = code.trim();
    if (!/^\d{4,8}$/.test(trimmed)) {
      setFieldError("کد تأیید را به درستی وارد کنید.");
      return;
    }

    setFieldError(undefined);
    setLoading(true);
    try {
      const response = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ mobile, code: trimmed }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok || !data.ok) {
        setServerError(mapError(data.error));
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setServerError(ERROR_MESSAGES.INTERNAL_ERROR);
    } finally {
      setLoading(false);
    }
  }

  async function onPasswordLogin(event: FormEvent) {
    event.preventDefault();
    setServerError(undefined);
    setInfo(undefined);

    if (!password) {
      setFieldError("رمز عبور را وارد کنید.");
      return;
    }

    setFieldError(undefined);
    setLoading(true);
    try {
      const response = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          mobile,
          password,
          callbackUrl,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        callbackUrl?: string;
      };

      if (!response.ok || !data.ok) {
        setServerError(mapError(data.error));
        return;
      }

      router.push(data.callbackUrl ?? callbackUrl);
      router.refresh();
    } catch {
      setServerError(ERROR_MESSAGES.INTERNAL_ERROR);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <div className="flex justify-center">
        <CompanyLogo href="/" imageClassName="h-14" />
      </div>
      <SectionHeader
        eyebrow="AUTH"
        title="ورود"
        dwgNo="LOG-01"
        description="ابتدا شماره موبایل را وارد کنید. روش ورود بر اساس دسترسی حساب نمایش داده می‌شود."
      />

      {serverError ? <Alert tone="error">{serverError}</Alert> : null}
      {info ? <Alert tone="info">{info}</Alert> : null}

      {phase === "mobile" ? (
        <form onSubmit={onSubmitMobile} className="flex flex-col gap-4">
          <FormField
            id="mobile"
            label="شماره موبایل"
            error={fieldError}
            hint="مثال: 09120000000"
          >
            <Input
              id="mobile"
              name="mobile"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="09xxxxxxxxx"
              value={mobile}
              invalid={Boolean(fieldError)}
              onChange={(event) => setMobile(event.target.value)}
              dir="ltr"
            />
          </FormField>
          <Button type="submit" loading={loading} className="w-full">
            ادامه
          </Button>
        </form>
      ) : null}

      {phase === "methods" ? (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-ink-soft">
            شماره{" "}
            <span className="font-mono text-ink" data-latin-nums="true" dir="ltr">
              {mobile}
            </span>
            {" "}
            — روش ورود را انتخاب کنید.
          </p>
          <div className="flex border border-ink/20">
            <button
              type="button"
              disabled={loading}
              className={cn(
                "flex-1 px-3 py-2 text-sm",
                method === "otp" ? "bg-ink text-paper" : "bg-paper text-ink",
              )}
              onClick={() => void onChooseOtp()}
            >
              ورود با پیامک
            </button>
            <button
              type="button"
              disabled={loading || !passwordAvailable}
              className={cn(
                "flex-1 px-3 py-2 text-sm",
                method === "password" ? "bg-ink text-paper" : "bg-paper text-ink",
                !passwordAvailable && "cursor-not-allowed opacity-40",
              )}
              onClick={onChoosePassword}
            >
              ورود با رمز
            </button>
          </div>
          <Button
            type="button"
            variant="ghost"
            disabled={loading}
            onClick={resetToMobile}
          >
            تغییر شماره موبایل
          </Button>
        </div>
      ) : null}

      {phase === "otp_verify" ? (
        <form onSubmit={onVerifyOtp} className="flex flex-col gap-4">
          <p className="text-sm text-ink-soft">
            کد برای{" "}
            <span className="font-mono text-ink" data-latin-nums="true" dir="ltr">
              {mobile}
            </span>{" "}
            ارسال شد.
          </p>
          <FormField id="code" label="کد تأیید" error={fieldError}>
            <Input
              ref={otpInputRef}
              id="code"
              name="one-time-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              pattern="[0-9]*"
              placeholder="------"
              value={code}
              invalid={Boolean(fieldError)}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, "").slice(0, 8))
              }
              dir="ltr"
              maxLength={8}
              enterKeyHint="done"
            />
          </FormField>
          <Button type="submit" loading={loading} className="w-full">
            تأیید و ورود
          </Button>
          <div className="flex flex-col gap-2">
            {passwordAvailable ? (
              <Button
                type="button"
                variant="ghost"
                disabled={loading}
                onClick={() => {
                  setPhase("methods");
                  setCode("");
                  setFieldError(undefined);
                  setServerError(undefined);
                  setInfo(undefined);
                }}
              >
                بازگشت به انتخاب روش
              </Button>
            ) : null}
            <Button
              type="button"
              variant="ghost"
              disabled={loading}
              onClick={resetToMobile}
            >
              تغییر شماره موبایل
            </Button>
          </div>
        </form>
      ) : null}

      {phase === "password" ? (
        <form onSubmit={onPasswordLogin} className="flex flex-col gap-4">
          <p className="text-sm text-ink-soft">
            ورود با رمز برای{" "}
            <span className="font-mono text-ink" data-latin-nums="true" dir="ltr">
              {mobile}
            </span>
          </p>
          <FormField id="password" label="رمز عبور" error={fieldError}>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              invalid={Boolean(fieldError)}
              onChange={(event) => setPassword(event.target.value)}
              dir="ltr"
            />
          </FormField>
          <Button type="submit" loading={loading} className="w-full">
            ورود
          </Button>
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              variant="ghost"
              disabled={loading}
              onClick={() => {
                setPhase("methods");
                setPassword("");
                setFieldError(undefined);
                setServerError(undefined);
                setInfo(undefined);
              }}
            >
              بازگشت به انتخاب روش
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={loading}
              onClick={resetToMobile}
            >
              تغییر شماره موبایل
            </Button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
