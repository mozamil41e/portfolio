import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { HeaderControls } from "@/components/header-controls";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getSettings, localizeSettings } from "@/lib/content";
import { fontVariables } from "@/lib/fonts";
import { SITE_URL } from "@/lib/site";
import { getTheme } from "@/lib/theme";
import "../globals.css";

// Content comes from the database, which the build cannot rely on.
export const dynamic = "force-dynamic";

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "site" });
  const { headline, intro, portraitUrl } = localizeSettings(await getSettings(), locale);
  const title = `${t("name")} | ${headline}`;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${t("name")}` },
    description: intro,
    openGraph: { title, description: intro, locale, type: "website", images: [portraitUrl] },
  };
}

export default async function SiteLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [t, theme] = await Promise.all([getTranslations("site"), getTheme()]);

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} data-theme={theme} className={fontVariables}>
      <body className="min-h-screen overflow-x-clip font-sans text-[17px] leading-[1.8]">
        <NextIntlClientProvider>
          <header className="relative z-10 mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-[22px]">
            <Link href="/" className="flex min-h-11 items-center font-display text-[19px] font-bold">
              {t("name")}
            </Link>
            <nav
              aria-label={t("navLabel")}
              className="flex rounded-[30px] border border-line bg-card px-2.5 py-[3px] max-[760px]:order-3 max-[760px]:w-full max-[760px]:justify-between"
            >
              {(["projects", "about", "skills", "contact"] as const).map((id) => (
                <Link key={id} href={`/#${id}`} className="flex min-h-11 items-center px-4 hover:text-accent max-[760px]:px-2">
                  {t(id)}
                </Link>
              ))}
            </nav>
            <HeaderControls initialTheme={theme} />
          </header>
          {children}
          <footer className="border-t border-line">
            <p className="mx-auto max-w-[1160px] px-6 py-7 text-[15px] text-muted">
              © {new Date().getFullYear()} {t("name")}
            </p>
          </footer>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
