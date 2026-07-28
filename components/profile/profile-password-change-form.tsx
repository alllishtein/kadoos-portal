"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";

type Props = {
  enabled: boolean;
};

export function ProfilePasswordChangeForm({ enabled }: Props) {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [info, setInfo] = useState<string>();

  if (!enabled) {
    return null;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(undefined);
    setInfo(undefined);
    try {
      const res = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          password,
          confirmPassword,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(
          data.error === "VALIDATION"
            ? "رمز فعلی نادرست است یا رمز جدید معتبر نیست."
            : data.message ?? "تغییر رمز ناموفق بود.",
        );
        return;
      }
      setCurrentPassword("");
      setPassword("");
      setConfirmPassword("");
      setInfo("رمز عبور تغییر کرد.");
      router.refresh();
    } catch {
      setError("خطای شبکه. دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="flex max-w-md flex-col gap-4 border border-ink/20 p-4">
      <div>
        <h3 className="text-sm font-semibold">تغییر رمز عبور</h3>
        <p className="mt-1 text-xs text-ink-soft">
          ورود با رمز برای حساب شما فعال است. برای تغییر، رمز فعلی لازم است.
        </p>
      </div>
      {error ? <Alert tone="error">{error}</Alert> : null}
      {info ? <Alert tone="success">{info}</Alert> : null}
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <FormField label="رمز فعلی" id="current-password">
          <Input
            id="current-password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            disabled={loading}
            dir="ltr"
            autoComplete="current-password"
          />
        </FormField>
        <FormField label="رمز جدید" id="new-password">
          <Input
            id="new-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
            disabled={loading}
            dir="ltr"
            autoComplete="new-password"
          />
        </FormField>
        <FormField label="تکرار رمز جدید" id="confirm-password">
          <Input
            id="confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength={8}
            required
            disabled={loading}
            dir="ltr"
            autoComplete="new-password"
          />
        </FormField>
        <Button type="submit" disabled={loading}>
          {loading ? "…" : "تغییر رمز"}
        </Button>
      </form>
    </section>
  );
}
