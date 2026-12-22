"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { site } from "@/data/site";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function Navbar() {
  const [active, setActive] = useState("#work");
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const available = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(available > 0 ? window.scrollY / available : 0);
      let current = "#work";
      for (const item of site.nav) {
        const section = document.querySelector(item.href);
        if (section && section.getBoundingClientRect().top <= 150) current = item.href;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  return <header className="nav-wrap">
    <div className="nav-pill">
      <a href="#top" className="brand-logo">
        <Image className="logo-light" src={site.logoLight} alt={site.name} width={430} height={323} priority />
        <Image className="logo-dark" src={site.logoDark} alt={site.name} width={423} height={334} priority />
      </a>
      <nav aria-label={site.ui.menu} className="nav-links">
        {site.nav.map(item => <a key={item.href} href={item.href} className={active === item.href ? "active" : ""} aria-current={active === item.href ? "location" : undefined}>{item.label}</a>)}
      </nav>
      <ThemeToggle />
    </div>
    <div className="scroll-progress" aria-hidden="true"><span style={{ transform: `scaleX(${progress})` }} /></div>
  </header>;
}
