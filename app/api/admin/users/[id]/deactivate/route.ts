import { NextResponse } from "next/server";

import { requireUsersActor, usersErrorResponse } from "@/lib/api/users";
import { deactivateUser } from "@/lib/services/user-admin/deactivate-user";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_request: Request, ctx: Ctx) {
  const gate = await requireUsersActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const user = await deactivateUser(gate.actor, id);
    return NextResponse.json({ user });
  } catch (error) {
    return usersErrorResponse(error);
  }
}
