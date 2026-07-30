import { CertificatesPageView } from "@/components/website/certificates/certificates-page-view";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

export async function generateMetadata() {
  return buildCmsMetadata({
    pageSlug: "certificates",
    title: "گواهینامه‌ها",
    description:
      "گواهینامه‌ها و مجوزهای عمومی گروه مهندسین کادوس — اعتبارسنجی حرفه‌ای و مدارک قابل استعلام.",
    path: "/certificates",
  });
}

/**
 * Website Sprint 4 — Certificates & licenses.
 */
export default function CertificatesPage() {
  return <CertificatesPageView />;
}
