import type { Role } from "@prisma/client";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    mobile: string;
    role: Role;
    name?: string | null;
  }

  interface Session {
    user: {
      id: string;
      mobile: string;
      role: Role;
      name?: string | null;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    mobile: string;
    role: Role;
    name?: string | null;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    mobile: string;
    role: Role;
    name?: string | null;
  }
}

