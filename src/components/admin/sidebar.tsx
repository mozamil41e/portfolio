"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Icon, type IconName } from "../icon";
import { type Theme, useTheme } from "../use-theme";

const MENU: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin/projects", label: "المشاريع", icon: "projects" },
  { href: "/admin/about", label: "نبذة عني", icon: "person" },
  { href: "/admin/skills", label: "المهارات", icon: "sliders" },
  { href: "/admin/cv", label: "السيرة الذاتية", icon: "document" },
  { href: "/admin/messages", label: "رسائل الزوار", icon: "mail" },
];

export function Sidebar({ unread, initialTheme }: { unread: number; initialTheme: Theme }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggle } = useTheme(initialTheme);

  async function signOut() {
    await authClient.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <aside className="flex min-w-0 flex-[0_0_240px] flex-col gap-5 border-e border-line bg-tint px-4 py-7 max-[760px]:basis-full max-[760px]:border-e-0 max-[760px]:border-b max-[760px]:px-5 max-[760px]:py-4">
      <p className="px-3 font-display text-lg font-semibold">لوحة التحكم</p>
      <nav aria-label="أقسام لوحة التحكم" className="flex flex-col gap-1 max-[760px]:flex-row max-[760px]:flex-wrap">
        {MENU.map(({ href, label, icon }) => {
          const current = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={current ? "page" : undefined}
              className={`flex min-h-[46px] shrink-0 items-center gap-3 rounded-[10px] px-3 font-medium ${current ? "bg-selected text-accent" : ""}`}
            >
              <Icon name={icon} stroke={1.7} />
              <span>{label}</span>
              {href === "/admin/messages" && unread > 0 && (
                <span aria-label={`${unread} غير مقروءة`} className="ms-auto min-w-6 rounded-xl bg-accent px-1 text-center text-sm leading-6 text-on">
                  {unread}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto flex flex-wrap gap-x-2 gap-y-1 max-[760px]:mt-1">
        {/* A full page load, because the site and the dashboard have separate layouts. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="flex min-h-11 items-center px-3 text-accent underline underline-offset-[5px]">عرض الموقع</a>
        <button type="button" onClick={toggle} className="btn-plain text-muted">{theme === "dark" ? "الوضع الفاتح" : "الوضع الداكن"}</button>
        <button type="button" onClick={signOut} className="btn-plain text-muted">تسجيل الخروج</button>
      </div>
    </aside>
  );
}
