"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { site } from "@/data/site";
import { Icon } from "./Icon";

function subscribeMounted() {
  return () => {};
}

function subscribeMotion(callback: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribeMounted, () => true, () => false);
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true
  );
  const transition = useRef<ViewTransition | null>(null);
  const iconRef = useRef<HTMLSpanElement>(null);
  const angleRef = useRef(0);
  const previousTheme = useRef<string | undefined>(undefined);

  useEffect(() => () => {
    transition.current?.skipTransition();
    document.documentElement.classList.remove("theme-wiping");
  }, []);

  useEffect(() => {
    if (!mounted || !resolvedTheme || !iconRef.current) return;
    if (previousTheme.current === undefined) {
      previousTheme.current = resolvedTheme;
      return;
    }
    if (previousTheme.current === resolvedTheme) return;
    const delta = resolvedTheme === "dark" ? 360 : -360;
    previousTheme.current = resolvedTheme;
    if (reducedMotion) return;
    angleRef.current += delta;
    iconRef.current.style.transition = "transform 800ms cubic-bezier(0.65, 0, 0.25, 1)";
    iconRef.current.style.transform = `rotate(${angleRef.current}deg)`;
  }, [mounted, resolvedTheme, reducedMotion]);

  const toggle = () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    transition.current?.skipTransition();
    const root = document.documentElement;
    if (!document.startViewTransition || reducedMotion) {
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

  return (
    <button className="theme-toggle" aria-label={site.ui.theme} onClick={toggle}>
      <span ref={iconRef} className="theme-toggle-spin" style={{ display: "grid", placeItems: "center" }}>
        <span className="sun-icon"><Icon name="sun" /></span>
        <span className="moon-icon"><Icon name="moon" /></span>
      </span>
    </button>
  );
}
