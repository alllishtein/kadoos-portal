import { NextResponse } from "next/server";
import { Discipline } from "@prisma/client";

import {
  recruitmentErrorResponse,
  requireRecruitmentActor,
} from "@/lib/api/recruitment";
import { getOrCreateDraft } from "@/lib/services/recruitment/drafts";
import {
  DISCIPLINE_FROM_SLUG,
  disciplineSlugSchema,
} from "@/lib/validations/recruitment";

export async function POST(request: Request) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;

  try {
    const body = (await request.json()) as { discipline?: string; slug?: string };
    let discipline: Discipline | undefined;
    if (body.discipline && Object.values(Discipline).includes(body.discipline as Discipline)) {
      discipline = body.discipline as Discipline;
    } else if (body.slug) {
      const slug = disciplineSlugSchema.safeParse(body.slug);
      if (!slug.success) {
        return NextResponse.json(
          { error: "VALIDATION", message: "رشته نامعتبر است." },
          { status: 400 },
        );
      }
      discipline = DISCIPLINE_FROM_SLUG[slug.data];
    }
    if (!discipline) {
      return NextResponse.json(
        { error: "VALIDATION", message: "رشته نامعتبر است." },
        { status: 400 },
      );
    }

    const draft = await getOrCreateDraft(authResult.actor, discipline);
    return NextResponse.json({ draft }, { status: 201 });
  } catch (error) {
    return recruitmentErrorResponse(error);
  }
}
