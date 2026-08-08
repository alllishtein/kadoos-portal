"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { useOtpCodeAutofill } from "@/components/auth/use-otp-code-autofill";
import { WebsiteButton } from "@/components/website/website-button";
import { cn } from "@/lib/utils/cn";
import { isValidIranMobile, normalizeMobile } from "@/lib/utils/mobile";

type Phase = "otp_mobile" | "otp_verify" | "ask" | "done";

export type WebsiteSupportWidgetUser = {
  name: string | null;
  mobile: string;
};

type WebsiteSupportWidgetProps = {
  /** When already signed in on marketing pages, skip OTP. */
  initialUser?: WebsiteSupportWidgetUser | null;
};

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_MOBILE: "شماره موبایل معتبر نیست.",
  RATE_LIMITED: "تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.",
  OTP_INVALID: "کد واردشده نادرست است.",
  OTP_EXPIRED: "کد منقضی شده است. دوباره درخواست دهید.",
  OTP_MAX_ATTEMPTS: "تعداد تلاش‌ها تمام شد. کد جدید بگیرید.",
  USER_INACTIVE: "حساب کاربری غیرفعال است.",
  AUTH_FAILED: "ایجاد نشست ناموفق بود. دوباره تلاش کنید.",
  VALIDATION_ERROR: "اطلاعات واردشده نامعتبر است.",
  VALIDATION: "اطلاعات واردشده نامعتبر است.",
  FORBIDDEN: "دسترسی مجاز نیست.",
  UNAUTHORIZED: "نشست منقضی شده. دوباره وارد شوید.",
  INTERNAL_ERROR: "خطای سرور. لطفاً دوباره تلاش کنید.",
  SMS_DELIVERY_FAILED:
    "ارسال پیامک ناموفق بود. کمی بعد دوباره تلاش کنید.",
  SMS_NOT_CONFIGURED: "ارسال پیامک در دسترس نیست. با پشتیبانی تماس بگیرید.",
};

function mapError(code: string | undefined): string {
  if (!code) return ERROR_MESSAGES.INTERNAL_ERROR;
  return ERROR_MESSAGES[code] ?? "خطایی رخ داد. دوباره تلاش کنید.";
}

function splitName(full: string | null | undefined): {
  firstName: string;
  lastName: string;
} {
  const trimmed = (full ?? "").trim();
  if (!trimmed) return { firstName: "", lastName: "" };
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0]!, lastName: "" };
  return {
    firstName: parts[0]!,
    lastName: parts.slice(1).join(" "),
  };
}

function subjectFromQuestion(question: string): string {
  const compact = question.replace(/\s+/g, " ").trim();
  if (compact.length <= 80) return compact;
  return `${compact.slice(0, 77)}…`;
}

const fieldClass =
  "w-full border border-ink/20 bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-signal";

/**
 * Floating support widget (ADR-041): CSS 3D launcher + OTP → name → ticket.
 */
export function WebsiteSupportWidget({
  initialUser = null,
}: WebsiteSupportWidgetProps) {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>(
    initialUser ? "ask" : "otp_mobile",
  );
  const [mobile, setMobile] = useState(initialUser?.mobile ?? "");
  const [code, setCode] = useState("");
  const split = splitName(initialUser?.name);
  const [firstName, setFirstName] = useState(split.firstName);
  const [lastName, setLastName] = useState(split.lastName);
  const [question, setQuestion] = useState("");
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [serverError, setServerError] = useState<string | undefined>();
  const [info, setInfo] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const panelId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const otpInputRef = useRef<HTMLInputElement>(null);
  const applyOtpCode = useCallback((next: string) => {
    setCode(next);
    setFieldError(undefined);
  }, []);
  useOtpCodeAutofill(
    open && phase === "otp_verify",
    otpInputRef,
    applyOtpCode,
  );

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        launcherRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function resetErrors() {
    setFieldError(undefined);
    setServerError(undefined);
  }

  function closePanel() {
    setOpen(false);
    launcherRef.current?.focus();
  }

  function openPanel() {
    if (phase === "done") {
      setPhase(initialUser ? "ask" : "otp_mobile");
      setQuestion("");
      setTicketId(null);
      setCode("");
      resetErrors();
      setInfo(undefined);
    }
    setOpen(true);
  }

  async function onResendOtp() {
    resetErrors();
    setInfo(undefined);
    setLoading(true);
    try {
      const ok = await requestOtp(mobile);
      if (ok) {
        otpInputRef.current?.focus();
        otpInputRef.current?.select();
      }
    } finally {
      setLoading(false);
    }
  }

  async function requestOtp(normalized: string): Promise<boolean> {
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
    return true;
  }

  async function onRequestOtp(event: FormEvent) {
    event.preventDefault();
    resetErrors();
    setInfo(undefined);
    const normalized = normalizeMobile(mobile);
    if (!isValidIranMobile(normalized)) {
      setFieldError(ERROR_MESSAGES.INVALID_MOBILE);
      return;
    }
    setLoading(true);
    try {
      setMobile(normalized);
      const ok = await requestOtp(normalized);
      if (ok) setPhase("otp_verify");
    } finally {
      setLoading(false);
    }
  }

  async function onVerifyOtp(event: FormEvent) {
    event.preventDefault();
    resetErrors();
    setInfo(undefined);
    const trimmedCode = code.trim();
    if (!/^\d{6}$/.test(trimmedCode)) {
      setFieldError("کد باید ۶ رقم باشد.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, code: trimmedCode }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        user?: { name?: string | null; mobile?: string };
      };
      if (!response.ok || !data.ok) {
        setServerError(mapError(data.error));
        return;
      }
      const names = splitName(data.user?.name);
      if (names.firstName) setFirstName(names.firstName);
      if (names.lastName) setLastName(names.lastName);
      setPhase("ask");
    } finally {
      setLoading(false);
    }
  }

  async function onSubmitTicket(event: FormEvent) {
    event.preventDefault();
    resetErrors();
    setInfo(undefined);

    const first = firstName.trim();
    const last = lastName.trim();
    const body = question.trim();

    if (first.length < 2) {
      setFieldError("نام را کامل وارد کنید.");
      return;
    }
    if (last.length < 2) {
      setFieldError("نام خانوادگی را کامل وارد کنید.");
      return;
    }
    if (body.length < 10) {
      setFieldError("سؤال باید حداقل ۱۰ کاراکتر باشد.");
      return;
    }

    setLoading(true);
    try {
      const fullName = `${first} ${last}`;
      const profileRes = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fullName }),
      });
      if (!profileRes.ok) {
        const profileData = (await profileRes.json()) as { error?: string };
        setServerError(mapError(profileData.error));
        return;
      }

      const ticketRes = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subjectFromQuestion(body),
          body,
          source: "SUPPORT",
          departmentSlug: "general",
        }),
      });
      const ticketData = (await ticketRes.json()) as {
        ticket?: { id?: string };
        error?: string;
      };
      if (!ticketRes.ok || !ticketData.ticket?.id) {
        setServerError(mapError(ticketData.error));
        return;
      }

      setTicketId(ticketData.ticket.id);
      setPhase("done");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 pb-[env(safe-area-inset-bottom)] sm:bottom-6 sm:right-6"
      data-support-widget
    >
      {open ? (
        <section
          id={panelId}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${panelId}-title`}
          className={cn(
            "support-widget-panel pointer-events-auto flex w-[min(100vw-2.5rem,22rem)] flex-col overflow-hidden",
            "border border-ink/20 bg-paper text-ink shadow-[0_18px_40px_color-mix(in_srgb,var(--ink)_18%,transparent)]",
          )}
        >
          <header className="flex items-start justify-between gap-3 border-b border-ink/15 bg-blueprint px-4 py-3 text-paper">
            <div>
              <p className="website-eyebrow text-paper/70">پشتیبانی</p>
              <h2
                id={`${panelId}-title`}
                className="mt-1 text-base font-semibold tracking-tight"
              >
                ثبت تیکت
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-paper/80">
                {phase === "done"
                  ? "تیکت شما ثبت شد."
                  : phase === "ask"
                    ? "نام و سؤال‌تان را بنویسید."
                    : "اول موبایل را با کد یک‌بارمصرف تأیید کنید."}
              </p>
            </div>
            <button
              ref={closeRef}
              type="button"
              className="shrink-0 border border-paper/30 px-2 py-1 text-xs text-paper transition-colors hover:bg-paper/10"
              onClick={closePanel}
            >
              بستن
            </button>
          </header>

          <div className="grid gap-3 p-4">
            {serverError ? (
              <p className="border border-signal/40 bg-signal/10 px-3 py-2 text-xs text-ink" role="alert">
                {serverError}
              </p>
            ) : null}
            {info && !serverError ? (
              <p className="border border-ink/15 bg-paper-dim/50 px-3 py-2 text-xs text-ink-soft">
                {info}
              </p>
            ) : null}
            {fieldError ? (
              <p className="text-xs text-signal" role="alert">
                {fieldError}
              </p>
            ) : null}

            {phase === "otp_mobile" ? (
              <form className="grid gap-3" onSubmit={onRequestOtp}>
                <label className="grid gap-1.5 text-xs text-ink-soft">
                  شماره موبایل
                  <input
                    className={fieldClass}
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    placeholder="09xxxxxxxxx"
                    value={mobile}
                    onChange={(event) => setMobile(event.target.value)}
                    disabled={loading}
                    required
                  />
                </label>
                <WebsiteButton
                  type="submit"
                  variant="signal"
                  size="sm"
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? "در حال ارسال…" : "دریافت کد تأیید"}
                </WebsiteButton>
              </form>
            ) : null}

            {phase === "otp_verify" ? (
              <form className="grid gap-3" onSubmit={onVerifyOtp}>
                <p className="text-xs text-ink-soft" dir="ltr">
                  کد به {mobile} ارسال شد.
                </p>
                <label className="grid gap-1.5 text-xs text-ink-soft">
                  کد ۶ رقمی
                  <input
                    ref={otpInputRef}
                    className={fieldClass}
                    name="one-time-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    pattern="[0-9]*"
                    dir="ltr"
                    maxLength={6}
                    enterKeyHint="done"
                    placeholder="------"
                    value={code}
                    onChange={(event) =>
                      setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    disabled={loading}
                    required
                  />
                </label>
                <WebsiteButton
                  type="submit"
                  variant="signal"
                  size="sm"
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? "در حال بررسی…" : "تأیید و ادامه"}
                </WebsiteButton>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    className="text-ink-soft underline-offset-2 hover:text-ink hover:underline disabled:opacity-50"
                    disabled={loading}
                    onClick={() => {
                      resetErrors();
                      setCode("");
                      setInfo(undefined);
                      setPhase("otp_mobile");
                    }}
                  >
                    تغییر شماره
                  </button>
                  <button
                    type="button"
                    className="text-ink-soft underline-offset-2 hover:text-ink hover:underline disabled:opacity-50"
                    disabled={loading}
                    onClick={() => {
                      void onResendOtp();
                    }}
                  >
                    ارسال دوباره کد
                  </button>
                </div>
              </form>
            ) : null}

            {phase === "ask" ? (
              <form className="grid gap-3" onSubmit={onSubmitTicket}>
                <div className="grid grid-cols-2 gap-2">
                  <label className="grid gap-1.5 text-xs text-ink-soft">
                    نام
                    <input
                      className={fieldClass}
                      autoComplete="given-name"
                      value={firstName}
                      onChange={(event) => setFirstName(event.target.value)}
                      disabled={loading}
                      required
                    />
                  </label>
                  <label className="grid gap-1.5 text-xs text-ink-soft">
                    نام خانوادگی
                    <input
                      className={fieldClass}
                      autoComplete="family-name"
                      value={lastName}
                      onChange={(event) => setLastName(event.target.value)}
                      disabled={loading}
                      required
                    />
                  </label>
                </div>
                <label className="grid gap-1.5 text-xs text-ink-soft">
                  سؤال شما
                  <textarea
                    className={cn(fieldClass, "min-h-24 resize-y")}
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    disabled={loading}
                    required
                    maxLength={10_000}
                  />
                </label>
                <WebsiteButton
                  type="submit"
                  variant="signal"
                  size="sm"
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? "در حال ثبت…" : "ثبت تیکت"}
                </WebsiteButton>
              </form>
            ) : null}

            {phase === "done" ? (
              <div className="grid gap-3 text-sm leading-relaxed text-ink-soft">
                <p>
                  تیکت پشتیبانی ثبت شد. تیم ما پیگیری می‌کند.
                </p>
                {ticketId ? (
                  <p className="border border-ink/10 bg-paper-dim/40 px-3 py-2 text-xs" dir="ltr">
                    شناسه: {ticketId}
                  </p>
                ) : null}
                <p className="text-xs">
                  برای پیگیری بعدی می‌توانید از{" "}
                  <a
                    href="/login"
                    className="text-ink underline-offset-2 hover:underline"
                  >
                    ورود به پورتال
                  </a>{" "}
                  استفاده کنید.
                </p>
                <WebsiteButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={closePanel}
                >
                  بستن
                </WebsiteButton>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <div className="support-widget-scene pointer-events-auto">
        <button
          ref={launcherRef}
          type="button"
          className={cn(
            "support-widget-launcher outline-none",
            "focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
            open && "is-open",
          )}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? "بستن پشتیبانی" : "باز کردن پشتیبانی و ثبت تیکت"}
          onClick={() => {
            if (open) {
              closePanel();
            } else {
              openPanel();
            }
          }}
        >
          <span aria-hidden className="support-widget-launcher__glow" />
          <span aria-hidden className="support-widget-launcher__pulse" />
          <span
            aria-hidden
            className="support-widget-launcher__pulse support-widget-launcher__pulse--delay"
          />
          <span aria-hidden className="support-widget-launcher__ring" />
          <span
            aria-hidden
            className="support-widget-launcher__ring support-widget-launcher__ring--outer"
          />
          <span aria-hidden className="support-widget-launcher__shadow" />
          <span aria-hidden className="support-widget-launcher__core">
            <span className="support-widget-launcher__shine" />
          </span>
          <span className="support-widget-launcher__glyph" aria-hidden>
            ؟
          </span>
        </button>
      </div>
    </div>
  );
}
