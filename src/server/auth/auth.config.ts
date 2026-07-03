import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

import { db } from "@/server/db";
import { users, farms } from "@/server/db/schema";

/**
 * Auth.js v5 (NextAuth) configuration shared between the Node.js runtime
 * (route handlers, server actions) and, if ever needed, an edge-compatible
 * `proxy.ts`. The Credentials provider itself needs Node (bcrypt, DB
 * access), so route protection is implemented in `src/proxy.ts` using only
 * the JWT session (no `authorize()` call at the edge/proxy layer).
 */
export const authConfig = {
  // Required for any non-Vercel deployment (this app's actual target is a
  // self-hosted Docker container behind Coolify/Dokploy). Without this,
  // Auth.js v5 rejects the incoming Host header on every auth request
  // (session/providers/callback) with an "UntrustedHost" error, so no one
  // could sign in or register at all — Vercel is the only platform Auth.js
  // trusts a Host header on by default.
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string"
            ? credentials.email.toLowerCase().trim()
            : undefined;
        const password =
          typeof credentials?.password === "string"
            ? credentials.password
            : undefined;

        if (!email || !password) return null;

        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.email, email))
          .limit(1);

        if (!user) return null;

        const passwordMatches = await bcrypt.compare(
          password,
          user.passwordHash
        );
        if (!passwordMatches) return null;

        const [farm] = await db
          .select({ id: farms.id })
          .from(farms)
          .where(eq(farms.ownerUserId, user.id))
          .limit(1);

        return {
          id: user.id,
          email: user.email,
          farmId: farm?.id,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // On initial sign-in, `user` is the object returned from
      // `authorize()` above — persist farmId onto the token so every
      // subsequent session read has it without a DB round-trip.
      if (user) {
        token.farmId = (user as { farmId?: string }).farmId;
        token.userId = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.userId as string;
        session.user.farmId = token.farmId as string | undefined;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
