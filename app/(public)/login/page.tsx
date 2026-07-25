import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { LoginForm } from "@/components/auth/login-form";
import { Spinner } from "@/components/ui/spinner";
import { getCurrentUser } from "@/lib/auth/session";
import { getLicenseSnapshot } from "@/lib/services/licensing";
import { resolvePostLoginRedirect } from "@/lib/navigation/resolve-app-landing";
import { safeCallbackUrl } from "@/lib/utils/safe-callback-url";

export const metadata: Metadata = {
  title: "ورود",
};

type PageProps = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

export default async function LoginPage({ searchParams }: PageProps) {
  const user = await getCurrentUser();
  const params = await searchParams;
  if (user) {
    const snapshot = await getLicenseSnapshot();
    const target = resolvePostLoginRedirect(
      params.callbackUrl,
      { id: user.id, role: user.role },
      snapshot,
    );
    redirect(safeCallbackUrl(target));
  }

  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
