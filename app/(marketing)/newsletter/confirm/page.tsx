import type { Metadata } from "next";
import Link from "next/link";

import { WebsiteContainer } from "@/components/website/website-container";
import { confirmWebsiteNewsletter } from "@/lib/services/website/newsletter";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata: Metadata = buildWebsiteMetadata({
  title: "تأیید خبرنامه",
  path: "/newsletter/confirm",
  noIndex: true,
});

type Props = { searchParams: Promise<{ token?: string }> };

export default async function NewsletterConfirmPage({ searchParams }: Props) {
  const { token } = await searchParams;
  let ok = false;
  let message = "توکن تأیید نامعتبر است.";

  if (token) {
    try {
      await confirmWebsiteNewsletter(token);
      ok = true;
      message = "عضویت شما در خبرنامه تأیید شد.";
    } catch {
      ok = false;
      message = "لینک تأیید منقضی یا نامعتبر است.";
    }
  }

  return (
    <WebsiteContainer className="py-16 text-center">
      <p className="website-eyebrow text-line" data-latin-nums="true">
        {"// NEWSLETTER"}
      </p>
      <h1 className="website-h1 mt-3 text-ink">
        {ok ? "تأیید شد" : "تأیید ناموفق"}
      </h1>
      <p className="website-body mt-4 text-ink-soft">{message}</p>
      <Link
        href="/"
        className="mt-6 inline-block border border-ink/25 px-4 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
      >
        بازگشت به خانه
      </Link>
    </WebsiteContainer>
  );
}
