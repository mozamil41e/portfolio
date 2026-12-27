import type { ReactNode } from "react";
import { Sidebar } from "@/components/admin/sidebar";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTheme } from "@/lib/theme";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  const [unread, theme] = await Promise.all([db().message.count({ where: { read: false } }), getTheme()]);
  return (
    <div className="flex flex-1 flex-wrap items-stretch">
      <Sidebar unread={unread} initialTheme={theme} />
      <main className="min-w-0 flex-[999_1_560px] px-12 pt-10 pb-20 max-[760px]:px-5 max-[760px]:pt-7 max-[760px]:pb-16">
        <div className="flex max-w-[860px] flex-col gap-7">{children}</div>
      </main>
    </div>
  );
}
