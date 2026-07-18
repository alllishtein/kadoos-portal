import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DynamicPublicForm } from "@/components/website/dynamic-public-form";
import { getPublicFormBySlug } from "@/lib/services/website/forms/builder";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const form = await getPublicFormBySlug(slug);
  if (!form) return { title: "فرم", robots: { index: false } };
  return {
    title: form.title,
    description: form.description ?? undefined,
    robots: { index: false, follow: false },
  };
}

export default async function PublicDynamicFormPage({ params }: Props) {
  const { slug } = await params;
  const form = await getPublicFormBySlug(slug);
  if (!form) notFound();

  return (
    <div className="px-4 py-12 md:px-8">
      <DynamicPublicForm form={form} />
    </div>
  );
}
