/**
 * Contextual CTA helpers for customer experience (Sprint 15).
 */

export type ContextualCta = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  label: string;
};

export function contextualCtaForPath(pathname: string): ContextualCta {
  if (pathname.startsWith("/blog") || pathname.startsWith("/news")) {
    return {
      id: "content-consult",
      eyebrow: "// NEXT STEP",
      title: "از ایده تا اجرا",
      description: "اگر این مطلب به پروژه شما مرتبط است، مشاوره بگیرید.",
      href: "/consultation",
      label: "درخواست مشاوره",
    };
  }
  if (pathname.startsWith("/services") || pathname === "/projects") {
    return {
      id: "services-contact",
      eyebrow: "// ENGAGE",
      title: "خدمت مناسب را پیدا کردید؟",
      description: "مقایسه خدمات یا تماس مستقیم با تیم مهندسی.",
      href: "/services/compare",
      label: "مقایسه خدمات",
    };
  }
  if (pathname.startsWith("/careers") || pathname.startsWith("/cooperate")) {
    return {
      id: "careers-apply",
      eyebrow: "// JOIN",
      title: "همکار مهندس شوید",
      description: "مسیر همکاری رسمی از فرم همکاری آغاز می‌شود.",
      href: "/cooperate",
      label: "ارسال رزومه",
    };
  }
  return {
    id: "default-contact",
    eyebrow: "// CONNECT",
    title: "آماده شروع هستید؟",
    description: "تیم کادوس برای مشاوره و همکاری در دسترس است.",
    href: "/contact",
    label: "تماس با ما",
  };
}
