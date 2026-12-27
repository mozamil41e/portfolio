"use client";

import { useState } from "react";

export type Theme = "light" | "dark";

export function useTheme(initial: Theme) {
  const [theme, setTheme] = useState(initial);
  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.cookie = `theme=${next}; path=/; max-age=31536000; samesite=lax`;
    setTheme(next);
  }
  return { theme, toggle };
}
