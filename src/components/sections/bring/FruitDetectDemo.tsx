"use client";

import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef, useSyncExternalStore } from "react";

export function FruitDetectDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const scanLineRef = useRef<HTMLDivElement>(null);
  const pulseBandRef = useRef<HTMLDivElement>(null);
  const reduced = useSyncExternalStore(
    (callback) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", callback);
      return () => query.removeEventListener("change", callback);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  useGSAP(
    () => {
      const root = containerRef.current;
      const scanLine = scanLineRef.current;
      const pulseBand = pulseBandRef.current;
      if (!root || !scanLine || !pulseBand || reduced) return;

      let inView = true;
      let tabVisible = document.visibilityState === "visible";

      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });

      const updateVisibility = () => {
        if (inView && tabVisible) tl.play();
        else tl.pause();
      };

      tl.set(scanLine, { top: "0%", opacity: 0 })
        .set(pulseBand, { opacity: 0 })
        .to(scanLine, { opacity: 0.9, duration: 0.2 })
        .to(scanLine, { top: "100%", duration: 2.2, ease: "power1.inOut" }, "<")
        .to(scanLine, { opacity: 0, duration: 0.25 }, "-=0.25")
        .to(pulseBand, { opacity: 0.28, duration: 0.45, ease: "power2.out" })
        .to(pulseBand, { opacity: 0, duration: 0.65, ease: "power2.in" })
        .to({}, { duration: 1.2 });

      const observer = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          updateVisibility();
        },
        { threshold: 0.1 }
      );
      observer.observe(root);

      const onVisibilityChange = () => {
        tabVisible = document.visibilityState === "visible";
        updateVisibility();
      };
      document.addEventListener("visibilitychange", onVisibilityChange);

      return () => {
        observer.disconnect();
        document.removeEventListener("visibilitychange", onVisibilityChange);
        tl.kill();
      };
    },
    { scope: containerRef, dependencies: [reduced] }
  );

  return (
    <div
      ref={containerRef}
      className="relative h-full min-h-[210px] w-full overflow-hidden rounded-2xl border border-[var(--line)] bg-[#0f1310]"
    >
      <Image
        src="/images/projects/fruitect/fruitect-scan.jpg"
        alt=""
        fill
        sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 640px"
        className="object-cover object-[center_36%]"
      />

      <div
        ref={pulseBandRef}
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/15 via-white/10 to-transparent opacity-0"
        style={reduced ? { display: "none" } : undefined}
      />

      <div
        ref={scanLineRef}
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[var(--accent)] opacity-0 shadow-[0_0_14px_var(--accent)]"
        style={reduced ? { display: "none" } : undefined}
      />

      <span className="absolute right-2.5 top-2.5 rounded-full border border-white/25 bg-black/55 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
        Demo
      </span>
    </div>
  );
}
