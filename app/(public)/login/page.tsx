import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { Spinner } from "@/components/ui/spinner";
import { getCurrentUser } from "@/lib/auth/session";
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
    redirect(safeCallbackUrl(params.callbackUrl));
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
