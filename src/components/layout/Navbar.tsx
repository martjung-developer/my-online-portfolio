"use client";

import { useTheme } from "next-themes";
import { useEffect, useState, useSyncExternalStore } from "react";
import { site } from "@/data/site";
import PillNav from "@/components/ui/PillNav";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { LogoMark } from "./LogoMark";

function subscribeMounted() {
  return () => {};
}

export function Navbar() {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribeMounted, () => true, () => false);
  const [active, setActive] = useState("");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const available = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(available > 0 ? window.scrollY / available : 0);
      let current = "";
      for (const item of site.nav) {
        const section = document.querySelector(item.href);
        if (section && section.getBoundingClientRect().top <= 150) current = item.href;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <header className="nav-wrap">
      <div className="nav-row">
        <div className="nav-pill-slot">
          <PillNav
            logo={<LogoMark />}
            logoAlt="Julian Martir home"
            logoHref="#top"
            items={site.nav.map(item => ({ label: item.label, href: item.href }))}
            activeHref={active}
            theme={isDark ? "dark" : "light"}
            layout="split"
            itemStyle="plain"
            hoverEffect="glide"
            indicator="pill"
            surface="glass"
            size="md"
            bounce={0.3}
            stretch={0.5}
            collapse="auto"
            intro={true}
            ariaLabel="Main"
            barColor="color-mix(in srgb, var(--bg) 72%, transparent)"
            textColor="var(--text)"
            highlightColor="var(--accent)"
            highlightTextColor={isDark ? "#14171F" : "#FFFFFF"}
          />
        </div>
        <div className="nav-theme-bubble">
          <ThemeToggle />
        </div>
      </div>
      <div className="scroll-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
    </header>
  );
}
