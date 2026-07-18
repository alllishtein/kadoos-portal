import { WebsiteContainer } from "@/components/website/website-container";

export default function MarketingLoading() {
  return (
    <WebsiteContainer className="py-16">
      <div
        className="h-3 w-24 animate-pulse bg-ink/10"
        aria-hidden
      />
      <div
        className="mt-4 h-10 max-w-md animate-pulse bg-ink/10"
        aria-hidden
      />
      <div
        className="mt-6 h-40 animate-pulse bg-ink/5"
        aria-hidden
      />
      <p className="sr-only">در حال بارگذاری…</p>
    </WebsiteContainer>
  );
}
