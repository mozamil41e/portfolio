"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Icon } from "./icon";
import { type Theme, useTheme } from "./use-theme";

const round = "flex h-11 items-center justify-center rounded-full border border-line bg-card hover:border-accent";

export function HeaderControls({ initialTheme }: { initialTheme: Theme }) {
  const t = useTranslations("site");
  const other = useLocale() === "ar" ? "en" : "ar";
  const { theme, toggle } = useTheme(initialTheme);
  return (
    <div className="flex gap-2">
      <Link href={usePathname()} locale={other} lang={other} className={`${round} px-4 text-[15px]`}>
        {other === "en" ? "English" : "العربية"}
      </Link>
      <button type="button" onClick={toggle} aria-label={theme === "dark" ? t("light") : t("dark")} className={`${round} w-11`}>
        <Icon name={theme === "dark" ? "sun" : "moon"} />
      </button>
    </div>
  );
}
