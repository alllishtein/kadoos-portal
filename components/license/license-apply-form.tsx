"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { LICENSE_KEY_MAX_LENGTH } from "@/lib/validations/licensing";

const ERROR_MESSAGES: Record<string, string> = {
  VALIDATION: "کلید مجوز نامعتبر است.",
  RATE_LIMITED: "تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.",
  FORBIDDEN: "دسترسی مجاز نیست.",
  INTERNAL: "خطای سرور. لطفاً دوباره تلاش کنید.",
};

export function LicenseApplyForm() {
  const router = useRouter();
  const [licenseKey, setLicenseKey] = useState("");
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    setSuccess(undefined);

    const trimmed = licenseKey.trim();
    if (!trimmed) {
      setError("کلید مجوز الزامی است.");
      return;
    }
    if (trimmed.length > LICENSE_KEY_MAX_LENGTH) {
      setError("کلید مجوز بیش از حد طولانی است.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/admin/license/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ licenseKey: trimmed }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
        record?: { customerLabel: string | null; modules: string[] };
      };

      if (!response.ok || !data.ok) {
        const code = data.error ?? "INTERNAL";
        setError(data.message ?? ERROR_MESSAGES[code] ?? ERROR_MESSAGES.INTERNAL);
        return;
      }

      setLicenseKey("");
      setSuccess(
        data.record?.customerLabel
          ? `مجوز «${data.record.customerLabel}» با ${data.record.modules.length.toLocaleString("fa-IR")} ماژول فعال اعمال شد.`
          : "مجوز با موفقیت اعمال شد.",
      );
      router.refresh();
    } catch {
      setError(ERROR_MESSAGES.INTERNAL);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="border border-ink/20 p-4">
      <h2 className="mb-4 text-sm font-semibold text-ink">اعمال / تمدید مجوز</h2>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {success ? <Alert tone="success">{success}</Alert> : null}

      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4">
        <FormField
          id="licenseKey"
          label="کلید مجوز"
          hint="رشته امضاشده دریافتی از فروشنده را اینجا بچسبانید."
        >
          <textarea
            id="licenseKey"
            name="licenseKey"
            rows={6}
            dir="ltr"
            className="w-full border border-ink/25 bg-paper px-3 py-2 font-mono text-xs text-ink"
            value={licenseKey}
            maxLength={LICENSE_KEY_MAX_LENGTH}
            onChange={(event) => setLicenseKey(event.target.value)}
            placeholder="base64url(payload).base64url(signature)"
            autoComplete="off"
            spellCheck={false}
          />
        </FormField>
        <Button type="submit" loading={loading} className="w-fit">
          اعمال مجوز
        </Button>
      </form>
    </section>
  );
}
