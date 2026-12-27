import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import ar from "../../messages/ar.json";
import en from "../../messages/en.json";
import { SITE_URL } from "./site";

const NAMES = { ar: ar.site.name, en: en.site.name };

type Page = { locale: Locale; href: string; title: string; description: string; image?: string };

/** The language links, and the card that appears when the page is shared. */
export function pageMetadata({ locale, href, title, description, image }: Page): Metadata {
  const paths = { ar: getPathname({ locale: "ar", href }), en: getPathname({ locale: "en", href }) };
  const images = [image ? { url: image } : { url: `/images/share-${locale}.jpg`, width: 1200, height: 630, alt: NAMES[locale] }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: paths[locale], languages: { ...paths, "x-default": paths.en } },
    openGraph: {
      type: "website",
      siteName: NAMES[locale],
      url: paths[locale],
      locale: locale === "ar" ? "ar_SA" : "en_US",
      title,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

type PersonFacts = { headline: string; intro: string; portraitUrl: string; skills: string[] };

/** Tells search engines that the site is about one person, under both spellings of the name. */
export function profileJsonLd(locale: Locale, { headline, intro, portraitUrl, skills }: PersonFacts, github: string) {
  const url = SITE_URL + getPathname({ locale, href: "/" });
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url,
    inLanguage: locale,
    name: NAMES[locale],
    mainEntity: {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: NAMES[locale],
      alternateName: NAMES[locale === "ar" ? "en" : "ar"],
      jobTitle: headline,
      description: intro,
      image: SITE_URL + portraitUrl,
      url: SITE_URL,
      sameAs: [`https://${github}`],
      knowsAbout: skills,
    },
  };
}
