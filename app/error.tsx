"use client";

import { WebsiteErrorFallback } from "@/components/website/website-error-fallback";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <WebsiteErrorFallback error={error} reset={reset} />;
}
