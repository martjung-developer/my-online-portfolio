"use client";

import { useEffect, useState } from "react";
import { hero } from "@/data/hero";

export function HeroRole() {
  const [text, setText] = useState<string>(hero.roles[0]);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let role = 0;
    let length = hero.roles[0].length;
    let deleting = true;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      if (preference.matches || document.hidden) return;
      if (deleting) {
        length--;
        setText(hero.roles[role].slice(0, length));
        if (length === 0) {
          deleting = false;
          role = (role + 1) % hero.roles.length;
        }
      } else {
        length++;
        setText(hero.roles[role].slice(0, length));
        if (length === hero.roles[role].length) deleting = true;
      }
      timer = setTimeout(tick, deleting && length === hero.roles[role].length ? 1900 : deleting ? 55 : 85);
    };
    const sync = () => {
      clearTimeout(timer);
      if (preference.matches || document.hidden) {
        role = 0;
        length = hero.roles[0].length;
        deleting = true;
        setText(hero.roles[0]);
      } else timer = setTimeout(tick, 1900);
    };
    sync();
    preference.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearTimeout(timer);
      preference.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return <p className="hero-role"><span>{hero.rolePrefix} </span><span className="typed-role" aria-hidden="true">{text}<i className="type-caret" /></span>
    <span className="sr-only">{hero.roles.join(", ")}</span></p>;
}
