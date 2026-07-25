"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { SectionHeader } from "@/components/ui/section-header";
import { isValidIranMobile, normalizeMobile } from "@/lib/utils/mobile";
import { safeCallbackUrl } from "@/lib/utils/safe-callback-url";

type Step = "request" | "verify";

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_MOBILE: "شماره موبایل معتبر نیست.",
  RATE_LIMITED: "تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.",
  OTP_INVALID: "کد واردشده نادرست است.",
  OTP_EXPIRED: "کد منقضی شده است. دوباره درخواست دهید.",
  OTP_MAX_ATTEMPTS: "تعداد تلاش‌ها تمام شد. کد جدید بگیرید.",
  USER_INACTIVE: "حساب کاربری غیرفعال است.",
  AUTH_FAILED: "ایجاد نشست ناموفق بود. دوباره تلاش کنید.",
  VALIDATION_ERROR: "اطلاعات واردشده نامعتبر است.",
  INVALID_JSON: "درخواست نامعتبر است.",
  INTERNAL_ERROR: "خطای سرور. لطفاً دوباره تلاش کنید.",
  SMS_DELIVERY_FAILED:
    "ارسال پیامک ناموفق بود. تنظیمات پیامک یا اعتبار سامانه را بررسی کنید.",
  SMS_NOT_CONFIGURED:
    "خط خدماتی ملی‌پیامک نیاز به قالب تأیید‌شده دارد. MELIPAYAMAK_OTP_BODY_ID را در .env تنظیم کنید.",
};

function mapError(code: string | undefined): string {
  if (!code) return ERROR_MESSAGES.INTERNAL_ERROR;
  return ERROR_MESSAGES[code] ?? "خطایی رخ داد. دوباره تلاش کنید.";
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl") ?? undefined);
  const [step, setStep] = useState<Step>("request");
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [serverError, setServerError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState<string | undefined>();

  async function onRequestOtp(event: FormEvent) {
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
      const response = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: normalized }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok || !data.ok) {
        setServerError(mapError(data.error));
        return;
      }

      setMobile(normalized);
      setStep("verify");
      setInfo("کد تأیید ارسال شد.");
    } catch {
      setServerError(ERROR_MESSAGES.INTERNAL_ERROR);
    } finally {
      setLoading(false);
    }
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
        body: JSON.stringify({
          mobile,
          code: trimmed,
          callbackUrl: searchParams.get("callbackUrl") ?? undefined,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        redirectTo?: string;
      };

      if (!response.ok || !data.ok) {
        setServerError(mapError(data.error));
        return;
      }

      router.push(safeCallbackUrl(data.redirectTo ?? callbackUrl));
      router.refresh();
    } catch {
      setServerError(ERROR_MESSAGES.INTERNAL_ERROR);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <SectionHeader
        eyebrow="AUTH"
        title="ورود با شماره موبایل"
        dwgNo="LOG-01"
        description="کد یک‌بارمصرف از طریق پیامک ارسال می‌شود."
      />

      {serverError ? <Alert tone="error">{serverError}</Alert> : null}
      {info ? <Alert tone="info">{info}</Alert> : null}

      {step === "request" ? (
        <form onSubmit={onRequestOtp} className="flex flex-col gap-4">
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
            دریافت کد تأیید
          </Button>
        </form>
      ) : (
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
              id="code"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="------"
              value={code}
              invalid={Boolean(fieldError)}
              onChange={(event) => setCode(event.target.value)}
              dir="ltr"
              maxLength={8}
            />
          </FormField>
          <Button type="submit" loading={loading} className="w-full">
            تأیید و ورود
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={loading}
            onClick={() => {
              setStep("request");
              setCode("");
              setFieldError(undefined);
              setServerError(undefined);
              setInfo(undefined);
            }}
          >
            تغییر شماره موبایل
          </Button>
        </form>
      )}
    </div>
  );
}
