import { NextResponse } from "next/server";

import { requireUsersActor, usersErrorResponse } from "@/lib/api/users";
import { getUser } from "@/lib/services/user-admin/queries";
import { updateUserProfile } from "@/lib/services/user-admin/update-user";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requireUsersActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const user = await getUser(gate.actor, id);
    return NextResponse.json({ user });
  } catch (error) {
    return usersErrorResponse(error);
  }
}

export async function PATCH(request: Request, ctx: Ctx) {
  const gate = await requireUsersActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const body: unknown = await request.json();
    const user = await updateUserProfile(gate.actor, id, body);
    return NextResponse.json({ user });
  } catch (error) {
    return usersErrorResponse(error);
  }
}
