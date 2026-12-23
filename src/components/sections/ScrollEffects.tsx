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
    const distance = window.innerWidth < 700 ? 8 : 22;
    gsap.utils.toArray<HTMLElement>(".hero-glows, .hero-visual, .hero-copy").forEach((element, index) => {
      gsap.fromTo(element, { y: -distance * (index + 1) }, { y: distance * (index + 1), ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 } });
    });
  }, []);
  return null;
}
