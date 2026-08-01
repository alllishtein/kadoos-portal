import fs from "fs";
import path from "path";

import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { isUserGuideSlug } from "@/lib/constants/user-guides";

export const runtime = "nodejs";

type Params = { params: Promise<{ slug: string }> };

function pdfPathForSlug(slug: string) {
  return path.join(process.cwd(), "راهنمای کاربری", "pdf", `${slug}.pdf`);
}

export async function GET(_request: Request, { params }: Params) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }

  const { slug } = await params;
  if (!isUserGuideSlug(slug)) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  const filePath = pdfPathForSlug(slug);
  if (!fs.existsSync(filePath)) {
    return NextResponse.json(
      { error: "PDF_MISSING", hint: "Run: npx tsx scripts/build-user-guide-pdfs.ts" },
      { status: 404 },
    );
  }

  const buffer = fs.readFileSync(filePath);
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${slug}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
