import { NextResponse } from "next/server";

import { requireUsersActor, usersErrorResponse } from "@/lib/api/users";
import { createStaffUser } from "@/lib/services/user-admin/create-user";
import { listUsers } from "@/lib/services/user-admin/queries";

export async function GET(request: Request) {
  const gate = await requireUsersActor();
  if (!gate.ok) return gate.response;
  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    return NextResponse.json(await listUsers(gate.actor, filters));
  } catch (error) {
    return usersErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const gate = await requireUsersActor();
  if (!gate.ok) return gate.response;
  try {
    const body: unknown = await request.json();
    const user = await createStaffUser(gate.actor, body);
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return usersErrorResponse(error);
  }
}
