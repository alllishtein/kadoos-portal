import { NextResponse } from "next/server";

import { requireUsersActor, usersErrorResponse } from "@/lib/api/users";
import { promoteExternalUser } from "@/lib/services/user-admin/promote-external";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  const gate = await requireUsersActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const body: unknown = await request.json();
    const user = await promoteExternalUser(gate.actor, id, body);
    return NextResponse.json({ user });
  } catch (error) {
    return usersErrorResponse(error);
  }
}
