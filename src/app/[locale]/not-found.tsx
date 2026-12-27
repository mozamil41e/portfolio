import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { getPathname } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-[1160px] flex-col items-start justify-center gap-4 px-6 py-24">
      <h1 className="heading">{t("title")}</h1>
      <p className="text-muted">{t("text")}</p>
      <Link href={getPathname({ locale: useLocale(), href: "/" })} className="cta mt-2">{t("home")}</Link>
    </main>
  );
}
