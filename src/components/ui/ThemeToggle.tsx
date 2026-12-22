"use client";

import { useTheme } from "next-themes";
import { site } from "@/data/site";
import { Icon } from "./Icon";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return <button className="theme-toggle" aria-label={site.ui.theme} onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
    <span className="sun-icon"><Icon name="sun" /></span><span className="moon-icon"><Icon name="moon" /></span>
  </button>;
}
