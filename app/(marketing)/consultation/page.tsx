import { ConsultationPageView } from "@/components/website/consultation/consultation-page-view";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

export async function generateMetadata() {
  return buildCmsMetadata({
    title: "مشاوره مهندسی",
    description:
      "درخواست مشاوره مهندسی از گروه کادوس — ثبت درخواست در سامانه پشتیبانی.",
    path: "/consultation",
  });
}

export default function ConsultationPage() {
  return <ConsultationPageView />;
}
