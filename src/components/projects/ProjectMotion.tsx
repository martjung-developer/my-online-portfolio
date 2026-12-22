"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function ProjectMotion({ scope }: { scope: RefObject<HTMLElement | null> }) {
  useGSAP(() => {
    const section = scope.current;
    if (!section) return;
    gsap.fromTo(".circuit-line", { strokeDashoffset: 1 }, {
      strokeDashoffset: 0,
      duration: 1.5,
      stagger: 0.08,
      ease: "power2.out",
      scrollTrigger: { trigger: section, start: "top 85%", once: true },
    });
    const parallax = [
      [".phone-parallax", 22],
      [".project-number-parallax", -30],
      [".circuit-parallax", -45],
    ] as const;
    for (const [selector, distance] of parallax) {
      gsap.fromTo(selector, { y: -distance }, {
        y: distance,
        ease: "none",
        scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 1 },
      });
    }
  }, { scope });
  return null;
}
