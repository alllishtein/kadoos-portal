"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  setPasswordLoginEnabledAction,
  setUserPasswordAction,
} from "@/lib/actions/users";
import { formatPersianDate } from "@/lib/utils/persian-date";

type Props = {
  userId: string;
  passwordLoginEnabled: boolean;
  hasPassword: boolean;
  passwordUpdatedAt: Date | string | null;
};

export function UserPasswordAdminPanel({
  userId,
  passwordLoginEnabled,
  hasPassword,
  passwordUpdatedAt,
}: Props) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string>();
  const [info, setInfo] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSetPassword(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(undefined);
    setInfo(undefined);
    const result = await setUserPasswordAction(userId, {
      password,
      confirmPassword,
    });
    if (!result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    setPassword("");
    setConfirmPassword("");
    setInfo("رمز عبور ذخیره شد.");
    setLoading(false);
    router.refresh();
  }

  async function onToggle(enabled: boolean) {
    setLoading(true);
    setError(undefined);
    setInfo(undefined);
    const result = await setPasswordLoginEnabledAction(userId, enabled);
    if (!result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    setInfo(enabled ? "ورود با رمز فعال شد." : "ورود با رمز غیرفعال شد.");
    setLoading(false);
    router.refresh();
  }

  return (
    <section className="flex flex-col gap-4 border border-ink/20 p-4">
      <div>
        <p className="font-mono text-[10px] tracking-wider text-line">
          PASSWORD LOGIN
        </p>
        <h3 className="mt-1 text-sm font-semibold">ورود با رمز عبور</h3>
        <p className="mt-1 text-xs text-ink-soft">
          فقط مدیر ارشد می‌تواند رمز را تنظیم/بازنشانی کند و پرچم دسترسی را
          روشن یا خاموش کند. ورود با پیامک همچنان در دسترس است.
        </p>
      </div>

      <dl className="grid gap-2 text-sm md:grid-cols-3">
        <div>
          <dt className="text-ink-soft">وضعیت پرچم</dt>
          <dd>{passwordLoginEnabled ? "فعال" : "غیرفعال"}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">رمز تنظیم‌شده</dt>
          <dd>{hasPassword ? "بله" : "خیر"}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">آخرین به‌روزرسانی رمز</dt>
          <dd data-latin-nums="true">
            {passwordUpdatedAt ? formatPersianDate(passwordUpdatedAt) : "—"}
          </dd>
        </div>
      </dl>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {info ? <Alert tone="success">{info}</Alert> : null}

      <form onSubmit={onSetPassword} className="flex max-w-md flex-col gap-3">
        <FormField label="رمز جدید" id="admin-password">
          <Input
            id="admin-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            maxLength={128}
            required
            disabled={loading}
            dir="ltr"
            autoComplete="new-password"
          />
        </FormField>
        <FormField label="تکرار رمز" id="admin-password-confirm">
          <Input
            id="admin-password-confirm"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength={8}
            maxLength={128}
            required
            disabled={loading}
            dir="ltr"
            autoComplete="new-password"
          />
        </FormField>
        <Button type="submit" disabled={loading}>
          {loading ? "…" : "تنظیم / بازنشانی رمز"}
        </Button>
      </form>

      <div className="flex flex-wrap gap-2">
        {passwordLoginEnabled ? (
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            onClick={() => void onToggle(false)}
          >
            غیرفعال‌سازی ورود با رمز
          </Button>
        ) : (
          <Button
            type="button"
            variant="secondary"
            disabled={loading || !hasPassword}
            onClick={() => void onToggle(true)}
          >
            فعال‌سازی ورود با رمز
          </Button>
        )}
      </div>
    </section>
  );
}
