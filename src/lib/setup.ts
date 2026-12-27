import "server-only";
import { randomUUID } from "node:crypto";
import { auth } from "./auth";
import { db } from "./db";
import { projects, settings, skills } from "./starting-content";

/** Runs when the server starts. Safe to run any number of times. */
export async function setup() {
  await addStartingContent();
  await syncAdmin();
}

async function addStartingContent() {
  if (await db().settings.findUnique({ where: { id: 1 } })) return;
  await db().$transaction([
    db().settings.create({ data: { id: 1, ...settings } }),
    db().project.createMany({ data: projects.map((p, position) => ({ ...p, position })) }),
    db().skill.createMany({ data: skills.map((s, position) => ({ ...s, position })) }),
  ]);
}

/** Keeps the single dashboard account equal to ADMIN_EMAIL and ADMIN_PASSWORD. */
async function syncAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn("ADMIN_EMAIL or ADMIN_PASSWORD is not set, so the dashboard account was not changed.");
    return;
  }
  if (password.length < 10) throw new Error("ADMIN_PASSWORD must have at least 10 characters.");

  const { password: hasher } = await auth().$context;
  await db().user.deleteMany({ where: { email: { not: email } } });

  const user =
    (await db().user.findUnique({ where: { email } })) ??
    (await db().user.create({ data: { id: randomUUID(), email, name: "Admin", emailVerified: true } }));
  const account = await db().account.findFirst({ where: { userId: user.id, providerId: "credential" } });
  if (account?.password && (await hasher.verify({ hash: account.password, password }))) return;

  const hash = await hasher.hash(password);
  if (account) {
    await db().$transaction([
      db().account.update({ where: { id: account.id }, data: { password: hash } }),
      db().session.deleteMany({ where: { userId: user.id } }),
    ]);
  } else {
    await db().account.create({
      data: { id: randomUUID(), userId: user.id, accountId: user.id, providerId: "credential", password: hash },
    });
  }
}
