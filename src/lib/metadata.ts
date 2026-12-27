import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

/** Tells search engines that the two languages are the same page. */
export function alternates(locale: Locale, href: string): Metadata["alternates"] {
  const [ar, en] = [getPathname({ locale: "ar", href }), getPathname({ locale: "en", href })];
  return { canonical: locale === "ar" ? ar : en, languages: { ar, en, "x-default": ar } };
}
