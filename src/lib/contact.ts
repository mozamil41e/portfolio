"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { createTransport } from "nodemailer";
import { z } from "zod";
import { db } from "./db";
import { email, requiredText } from "./fields";
import { EMAIL, SITE_URL } from "./site";

const HOUR = 60 * 60 * 1000;
const PER_VISITOR = 5;
const PER_SITE = 40;

const schema = z.object({
  name: requiredText(120),
  email,
  text: requiredText(5000),
});

const INVALID = { name: "invalidName", email: "invalidEmail", text: "invalidText" } as const;

const recent = new Map<string, number[]>();

function visitorIsOverLimit(ip: string) {
  const since = Date.now() - HOUR;
  for (const [key, times] of recent) if (times.at(-1)! < since) recent.delete(key);
  const times = (recent.get(ip) ?? []).filter((time) => time >= since);
  if (times.length >= PER_VISITOR) return true;
  recent.set(ip, [...times, Date.now()]);
  return false;
}

export async function sendMessage(form: FormData): Promise<"sent" | "limited" | (typeof INVALID)[keyof typeof INVALID]> {
  if (form.get("website")) return "sent";
  const parsed = schema.safeParse({ name: form.get("name"), email: form.get("email"), text: form.get("text") });
  if (!parsed.success) return INVALID[parsed.error.issues[0].path[0] as keyof typeof INVALID];

  // Hostinger writes the real address in the first header and at the end of the
  // second one; whatever comes before it there was sent by the visitor.
  const sent = await headers();
  const ip = sent.get("x-real-ip") || sent.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
  if (visitorIsOverLimit(ip)) return "limited";
  // One person can have many addresses, so the whole site has a limit as well.
  if ((await db().message.count({ where: { createdAt: { gte: new Date(Date.now() - HOUR) } } })) >= PER_SITE) return "limited";

  await db().message.create({ data: parsed.data });
  after(() => notify(parsed.data));
  return "sent";
}

/** Optional: works only when the SMTP settings exist. The message is saved either way. */
async function notify({ name, email, text }: z.infer<typeof schema>) {
  const { SMTP_HOST, SMTP_PORT = "465", SMTP_USER, SMTP_PASSWORD } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD) return;
  try {
    await createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: SMTP_PORT === "465",
      auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
    }).sendMail({
      from: SMTP_USER,
      to: process.env.NOTIFY_EMAIL || EMAIL,
      replyTo: { name, address: email },
      subject: "رسالة جديدة من موقعك",
      text: `${name}\n${email}\n\n${text}\n\n${SITE_URL}/admin/messages`,
    });
  } catch (error) {
    console.error("The new message was saved, but the email notice failed.", error);
  }
}
