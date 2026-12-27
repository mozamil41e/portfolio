import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { HeaderControls } from "@/components/header-controls";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { fontVariables } from "@/lib/fonts";
import { SITE_URL } from "@/lib/site";
import "../globals.css";

// Pages are made on the first visit and then served ready. A change in the
// dashboard remakes them at once; the minute is for copies the CDN keeps.
export const revalidate = 60;

/** None at build time, because a new database is still empty then. */
export function generateStaticParams() {
  return [];
}

/** Runs before the first paint, so a saved light theme does not flash dark. */
const themeScript = `if(/(?:^|; )theme=light/.test(document.cookie))document.documentElement.dataset.theme="light"`;

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export const metadata: Metadata = { metadataBase: new URL(SITE_URL) };

export default async function SiteLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("site");
  const path = (href: string) => getPathname({ locale, href });

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen overflow-x-clip font-sans text-[17px] leading-[1.8]">
        <header className="relative z-10 mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-[22px]">
          <Link href={path("/")} className="flex min-h-11 items-center font-display text-[19px] font-bold">
            {t("name")}
          </Link>
          <nav
            aria-label={t("navLabel")}
            className="flex rounded-[30px] border border-line bg-card px-2.5 py-[3px] max-[760px]:order-3 max-[760px]:w-full max-[760px]:justify-between"
          >
            {(["projects", "about", "skills", "contact"] as const).map((id) => (
              <Link key={id} href={path(`/#${id}`)} className="flex min-h-11 items-center px-4 hover:text-accent max-[760px]:px-2">
                {t(id)}
              </Link>
            ))}
          </nav>
          <HeaderControls locale={locale} themeLabel={t("theme")} />
        </header>
        {children}
        <footer className="border-t border-line">
          <p className="mx-auto max-w-[1160px] px-6 py-7 text-[15px] text-muted">
            © {new Date().getFullYear()} {t("name")}
          </p>
        </footer>
      </body>
    </html>
  );
}
