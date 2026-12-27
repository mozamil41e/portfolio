import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getProjects } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ["/", ...(await getProjects("ar")).map((p) => `/projects/${p.slug}`)];
  return paths.flatMap((href) => {
    const [ar, en] = routing.locales.map((locale) => SITE_URL + getPathname({ locale, href }));
    return [ar, en].map((url) => ({ url, alternates: { languages: { ar, en } } }));
  });
}
