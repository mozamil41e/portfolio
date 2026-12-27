import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ar", "en"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  // English is always the first visit; the header button switches language.
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];
