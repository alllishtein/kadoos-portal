import type { WebsiteServiceItem } from "@/lib/website/services-content";
import Link from "next/link";

import { WebsiteShareCenter } from "@/components/website/website-share-center";

type Props = {
  services: WebsiteServiceItem[];
  selectedSlugs: string[];
};

/**
 * Side-by-side service comparison (Sprint 15).
 */
export function WebsiteServiceCompareView({
  services,
  selectedSlugs,
}: Props) {
  const selected = selectedSlugs
    .map((slug) => services.find((s) => s.slug === slug))
    .filter((s): s is WebsiteServiceItem => Boolean(s))
    .slice(0, 3);

  if (selected.length === 0) {
    return (
      <div className="mx-auto max-w-[var(--site-max)] px-4 py-12 sm:px-6">
        <h1 className="website-h1 text-ink">مقایسه خدمات</h1>
        <p className="mt-3 text-sm text-ink-soft">
          هنوز خدمتی انتخاب نشده. از{" "}
          <Link href="/services" className="text-blueprint underline">
            فهرست خدمات
          </Link>{" "}
          تا ۳ مورد را اضافه کنید.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[var(--site-max)] px-4 py-12 sm:px-6">
      <header className="mb-8">
        <p className="website-eyebrow text-line">{"// COMPARE"}</p>
        <h1 className="website-h1 mt-2 text-ink">مقایسه خدمات</h1>
        <p className="website-body mt-2 text-ink-soft">
          مقایسه تحریریه‌ای خدمات عمومی — مستقل از پروژه‌های ERP.
        </p>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse text-sm">
          <thead>
            <tr>
              <th className="border border-ink/15 bg-paper-dim/40 p-3 text-start">
                ویژگی
              </th>
              {selected.map((service) => (
                <th
                  key={service.slug}
                  className="border border-ink/15 bg-paper-dim/40 p-3 text-start"
                >
                  {service.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-ink/15 p-3 text-ink-soft">کد</td>
              {selected.map((service) => (
                <td
                  key={service.slug}
                  className="border border-ink/15 p-3 font-mono text-xs"
                  data-latin-nums="true"
                >
                  {service.code}
                </td>
              ))}
            </tr>
            <tr>
              <td className="border border-ink/15 p-3 text-ink-soft">خلاصه</td>
              {selected.map((service) => (
                <td key={service.slug} className="border border-ink/15 p-3">
                  {service.summary}
                </td>
              ))}
            </tr>
            <tr>
              <td className="border border-ink/15 p-3 text-ink-soft">اقدام</td>
              {selected.map((service) => (
                <td key={service.slug} className="border border-ink/15 p-3">
                  <Link
                    href={service.cta.href}
                    className="text-blueprint underline"
                  >
                    {service.cta.label}
                  </Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-8">
        <WebsiteShareCenter
          title="مقایسه خدمات کادوس"
          summary={`مقایسه: ${selected.map((s) => s.title).join(" · ")}`}
        />
      </div>
    </div>
  );
}
