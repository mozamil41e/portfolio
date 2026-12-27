import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import { SITE_URL } from "./site";

function createAuth() {
  return betterAuth({
    baseURL: SITE_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: prismaAdapter(db(), { provider: "mysql" }),
    emailAndPassword: { enabled: true, disableSignUp: true },
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: { "/sign-in/email": { window: 300, max: 10 } },
    },
    telemetry: { enabled: false },
    plugins: [nextCookies()],
  });
}

const store = globalThis as unknown as { auth?: ReturnType<typeof createAuth> };

export function auth() {
  return (store.auth ??= createAuth());
}

export const getSession = cache(async () => auth().api.getSession({ headers: await headers() }));

/** Every dashboard page and every dashboard action calls this first. */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}
