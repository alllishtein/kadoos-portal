import type { Metadata } from "next";
import Link from "next/link";

import { Alert } from "@/components/ui/alert";
import { SectionHeader } from "@/components/ui/section-header";

export const metadata: Metadata = {
  title: "درخواست ثبت شد",
};

type PageProps = {
  searchParams: Promise<{ ticketId?: string }>;
};

export default async function CooperateThanksPage({ searchParams }: PageProps) {
  const { ticketId } = await searchParams;

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <SectionHeader
        eyebrow="COOPERATE"
        title="درخواست ارسال شد"
        dwgNo="COP-99"
        description="فرم همکاری شما ثبت شد و تیکت پیگیری ایجاد گردید."
      />
      <Alert tone="success" title="موفق" className="mt-6">
        کارشناسان ما درخواست را بررسی می‌کنند.
      </Alert>
      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        {ticketId ? (
          <Link href={`/tickets/${ticketId}`} className="underline">
            مشاهده تیکت
          </Link>
        ) : null}
        <Link href="/dashboard" className="underline">
          داشبورد
        </Link>
        <Link href="/cooperate" className="underline">
          بازگشت به همکاری
        </Link>
      </div>
    </div>
  );
}
