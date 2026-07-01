import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      farmId?: string;
    } & DefaultSession["user"];
  }

  interface User {
    farmId?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: string;
    farmId?: string;
  }
}
