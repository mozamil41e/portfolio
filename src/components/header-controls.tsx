"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";
import { Icon } from "./icon";
import { applyTheme } from "./use-theme";

const round = "flex h-11 items-center justify-center rounded-full border border-line bg-card hover:border-accent";

export function HeaderControls({ locale, themeLabel }: { locale: "ar" | "en"; themeLabel: string }) {
  const page = usePathname().replace(/^\/(ar|en)(?=\/|$)/, "");
  const arabic = locale === "ar";

  // Changing the language replaces <html>, which drops the chosen theme.
  useLayoutEffect(() => {
    if (/(?:^|; )theme=light/.test(document.cookie)) document.documentElement.dataset.theme = "light";
  }, []);

  return (
    <div className="flex gap-2">
      <Link href={arabic ? page || "/" : `/ar${page}`} hrefLang={arabic ? "en" : "ar"} lang={arabic ? "en" : "ar"} className={`${round} px-4 text-[15px]`}>
        {arabic ? "English" : "العربية"}
      </Link>
      <button
        type="button"
        onClick={() => applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light")}
        aria-label={themeLabel}
        className={`${round} w-11`}
      >
        <Icon name="sun" className="light:hidden" />
        <Icon name="moon" className="hidden light:block" />
      </button>
    </div>
  );
}
