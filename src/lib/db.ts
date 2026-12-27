import "server-only";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";

function createClient() {
  const value = process.env.DATABASE_URL;
  if (!value) throw new Error("DATABASE_URL is not set");
  const url = new URL(value);
  return new PrismaClient({
    adapter: new PrismaMariaDb({
      host: url.hostname,
      port: Number(url.port || 3306),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: url.pathname.slice(1),
      // Shared hosting allows few connections per database user.
      connectionLimit: 5,
    }),
  });
}

const store = globalThis as unknown as { prisma?: PrismaClient };

/** Created on first use, so building the site does not need a database. */
export function db() {
  return (store.prisma ??= createClient());
}
