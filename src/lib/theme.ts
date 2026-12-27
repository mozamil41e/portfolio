import "server-only";
import { cookies } from "next/headers";

/** Read on the server, so the page never flashes in the wrong colours. */
export async function getTheme() {
  return (await cookies()).get("theme")?.value === "light" ? "light" : "dark";
}
