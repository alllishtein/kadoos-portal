import type { Metadata } from "next";

import { DisciplineHub } from "@/components/recruitment/discipline-hub";
import { auth } from "@/auth";

export const metadata: Metadata = {
  title: "همکاری با ما",
};

export default async function CooperateHubPage() {
  const session = await auth();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <DisciplineHub isLoggedIn={Boolean(session?.user)} />
    </div>
  );
}
