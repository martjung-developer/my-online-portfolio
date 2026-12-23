"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { site } from "@/data/site";
import { Icon } from "./Icon";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const transition = useRef<ViewTransition | null>(null);
  useEffect(() => () => {
    transition.current?.skipTransition();
    document.documentElement.classList.remove("theme-wiping");
  }, []);
  const toggle = () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    transition.current?.skipTransition();
    const root = document.documentElement;
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.remove("theme-wiping");
      setTheme(next);
      return;
    }
    root.classList.add("theme-wiping");
    const current = document.startViewTransition(() => flushSync(() => setTheme(next)));
    transition.current = current;
    void current.finished.then(() => {
      if (transition.current === current) {
        root.classList.remove("theme-wiping");
        transition.current = null;
      }
    });
  };
  return <button className="theme-toggle" aria-label={site.ui.theme} onClick={toggle}>
    <span className="sun-icon"><Icon name="sun" /></span><span className="moon-icon"><Icon name="moon" /></span>
  </button>;
}
