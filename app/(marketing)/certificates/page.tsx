import { CertificatesPageView } from "@/components/website/certificates/certificates-page-view";
import { buildWebsiteMetadata } from "@/lib/website/seo";

export const metadata = buildWebsiteMetadata({
  title: "گواهینامه‌ها",
  description:
    "گواهینامه‌ها و مجوزهای عمومی گروه مهندسی کادوس — اعتبارسنجی حرفه‌ای و مدارک قابل استعلام.",
  path: "/certificates",
});

/**
 * Website Sprint 4 — Certificates & licenses.
 */
export default function CertificatesPage() {
  return <CertificatesPageView />;
}
