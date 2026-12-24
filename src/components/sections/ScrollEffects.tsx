"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function ScrollEffects() {
  useGSAP(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    gsap.utils.toArray<HTMLElement>(".section-heading, .project-wrap, .bento-card, .skill-group, .about-copy, .contact-content").forEach(element => {
      gsap.fromTo(element, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .55, ease: "power2.out", scrollTrigger: { trigger: element, start: "top 88%", once: true } });
    });
  }, []);
  return null;
}
