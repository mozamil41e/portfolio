import type { Metadata } from "next";
import type { ReactNode } from "react";
import { fontVariables } from "@/lib/fonts";
import { getTheme } from "@/lib/theme";
import "../globals.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "لوحة التحكم", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" data-area="admin" data-theme={await getTheme()} className={fontVariables}>
      <body className="flex min-h-screen flex-col font-sans text-base leading-[1.7]">{children}</body>
    </html>
  );
}
