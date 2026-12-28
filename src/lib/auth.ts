import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import { SITE_URL } from "./site";

const HOUR = 60 * 60 * 1000;
const SIGN_INS_PER_HOUR = 100;
let signIns: number[] = [];

/** The limit in createAuth is per address. This one is for everyone together,
 * for someone who guesses the password from many addresses. */
const limitAllSignIns = createAuthMiddleware(async ({ path }) => {
  if (path !== "/sign-in/email") return;
  const now = Date.now();
  signIns = signIns.filter((time) => time > now - HOUR);
  if (signIns.length >= SIGN_INS_PER_HOUR) throw new APIError("TOO_MANY_REQUESTS");
  signIns.push(now);
});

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
    // Hostinger sets this one itself, while visitors can add to x-forwarded-for.
    advanced: { ipAddress: { ipAddressHeaders: ["x-real-ip"] } },
    hooks: { before: limitAllSignIns },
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
