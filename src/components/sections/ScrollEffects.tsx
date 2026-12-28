"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const ENTRANCE_SELECTOR = [
  "#work > .shell > .section-heading",
  "#about .section-heading",
  "#about dl > div",
].join(", ");

export function ScrollEffects() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const cleanup: Array<() => void> = [];

      const heroLayout = document.querySelector<HTMLElement>(".hero-layout");
      if (heroLayout) {
        const heroTween = gsap.to(heroLayout, {
          y: -32,
          scale: 0.985,
          opacity: 0.4,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: "#top",
            start: "top top",
            end: "bottom top",
            scrub: true,
            fastScrollEnd: true,
          },
        });
        cleanup.push(() => {
          heroTween.kill();
          gsap.set(heroLayout, { clearProps: "transform,opacity" });
        });
      }

      const targets = gsap.utils.toArray<HTMLElement>(ENTRANCE_SELECTOR).filter((element) => {
        if (element.closest(".project-phase-section")) return false;
        if (element.closest(".persistent-phone-canvas")) return false;
        return true;
      });

      targets.forEach((element) => {
        const trigger = ScrollTrigger.create({
          trigger: element,
          start: "top 90%",
          end: "bottom top",
          fastScrollEnd: true,
          onEnter: () => {
            gsap.fromTo(
              element,
              { y: 20, opacity: 0.3 },
              {
                y: 0,
                opacity: 1,
                duration: 0.55,
                ease: "power3.out",
                overwrite: "auto",
              }
            );
          },
          onEnterBack: () => {
            gsap.fromTo(
              element,
              { y: -16, opacity: 0.5 },
              {
                y: 0,
                opacity: 1,
                duration: 0.45,
                ease: "power3.out",
                overwrite: "auto",
              }
            );
          },
        });

        cleanup.push(() => {
          trigger.kill();
          gsap.set(element, { clearProps: "transform,opacity" });
        });
      });

      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready?.then(refresh).catch(() => {});
      const timer = window.setTimeout(refresh, 150);

      return () => {
        window.clearTimeout(timer);
        cleanup.forEach((fn) => fn());
      };
    });

    return () => mm.revert();
  }, []);

  return null;
}
