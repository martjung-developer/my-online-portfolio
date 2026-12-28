"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useSmoothScroll } from "@/components/ui/SmoothScroll";
import { site } from "@/data/site";

export function SplashScreen() {
  const rootRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const skipRef = useRef<HTMLSpanElement>(null);
  const topPanelRef = useRef<HTMLDivElement>(null);
  const bottomPanelRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const finishedRef = useRef(false);
  const [mounted, setMounted] = useState(true);
  const { stop, start, refresh } = useSmoothScroll();

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    timelineRef.current?.kill();
    timelineRef.current = null;
    try {
      const hasSplashParam = window.location.search.indexOf("splash=1") !== -1;
      if (!hasSplashParam) {
        window.sessionStorage.setItem("portfolio-visited", "1");
      }
    } catch {}
    delete document.documentElement.dataset.splash;
    delete document.documentElement.dataset.splashLogo;
    document.body.style.overflow = "";
    start();
    refresh();
    requestAnimationFrame(() => refresh());
    setMounted(false);
  }, [start, refresh]);

  useEffect(() => {
    const isActive = document.documentElement.dataset.splash === "active";
    if (!isActive) {
      const id = window.requestAnimationFrame(() => setMounted(false));
      return () => window.cancelAnimationFrame(id);
    }

    finishedRef.current = false;
    stop();

    const root = rootRef.current;
    const glow = glowRef.current;
    const logoWrap = logoWrapRef.current;
    const meta = metaRef.current;
    const progressFill = progressFillRef.current;
    const countEl = countRef.current;
    const skipEl = skipRef.current;
    const topPanel = topPanelRef.current;
    const bottomPanel = bottomPanelRef.current;

    if (!root || !glow || !logoWrap || !meta || !progressFill || !countEl || !skipEl || !topPanel || !bottomPanel) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === " " || event.key === "Enter") {
        event.preventDefault();
        finish();
      }
    };

    const fallbackTimer = window.setTimeout(finish, 3200);
    window.addEventListener("keydown", onKeyDown);

    const ctx = gsap.context(() => {
      const ticks = root.querySelectorAll<HTMLElement>(".splash-tick");
      const counter = { value: 0 };

      gsap.set(logoWrap, { clipPath: "inset(100% 0% 0% 0%)", scale: 1.05, x: 0, y: 0, opacity: 1 });
      gsap.set(progressFill, { scaleX: 0 });
      gsap.set(glow, { opacity: 0, scale: 0.88 });
      gsap.set(ticks, { opacity: 0, scale: 0.75 });
      gsap.set(meta, { opacity: 1 });
      gsap.set(skipEl, { opacity: 0.45 });
      countEl.textContent = "00%";

      const tl = gsap.timeline({
        onComplete: finish,
      });
      timelineRef.current = tl;

      tl.to(
        glow,
        { opacity: 1, scale: 1, duration: 0.75, ease: "power2.out" },
        0
      );

      tl.to(
        logoWrap,
        { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 0.75, ease: "power3.out" },
        0
      );

      tl.to(
        progressFill,
        { scaleX: 1, duration: 0.75, ease: "power2.inOut" },
        0
      );

      tl.to(
        counter,
        {
          value: 100,
          duration: 0.75,
          ease: "power2.inOut",
          onUpdate: () => {
            if (countRef.current) {
              countRef.current.textContent = `${String(Math.round(counter.value)).padStart(2, "0")}%`;
            }
          },
        },
        0
      );

      tl.to(
        ticks,
        { opacity: 0.65, scale: 1, duration: 0.4, stagger: 0.04, ease: "power2.out" },
        0.15
      );

      tl.to(
        [meta, skipEl, ticks, glow],
        { opacity: 0, duration: 0.22, ease: "power2.out" },
        1.0
      );

      tl.add(() => {
        document.documentElement.dataset.splash = "opening";
        const target = document.querySelector<HTMLElement>(".nav-wrap .logo-mark-spin");
        const targetRect = target?.getBoundingClientRect();
        const logoRect = logoWrap.getBoundingClientRect();

        if (target && targetRect && targetRect.width > 0 && targetRect.height > 0 && logoRect.width > 0 && logoRect.height > 0) {
          document.documentElement.dataset.splashLogo = "hidden";
          const dx = targetRect.left + targetRect.width / 2 - (logoRect.left + logoRect.width / 2);
          const dy = targetRect.top + targetRect.height / 2 - (logoRect.top + logoRect.height / 2);
          const scale = Math.min(targetRect.width / logoRect.width, targetRect.height / logoRect.height);

          gsap.to(logoWrap, {
            x: dx,
            y: dy,
            scale,
            duration: 0.6,
            ease: "power4.inOut",
            onComplete: () => {
              delete document.documentElement.dataset.splashLogo;
              gsap.set(logoWrap, { opacity: 0 });
            },
          });
        } else {
          gsap.to(logoWrap, {
            y: -28,
            scale: 0.92,
            opacity: 0,
            duration: 0.48,
            ease: "power3.inOut",
          });
        }
      }, 1.0);

      tl.to(topPanel, { yPercent: -100, duration: 0.7, ease: "power4.inOut" }, 1.0);
      tl.to(bottomPanel, { yPercent: 100, duration: 0.7, ease: "power4.inOut" }, 1.0);
    }, root);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.removeEventListener("keydown", onKeyDown);
      ctx.revert();
      timelineRef.current = null;
    };
  }, [stop, finish]);

  if (!mounted) return null;

  return (
    <div
      ref={rootRef}
      className="splash-screen"
      role="presentation"
      aria-hidden="true"
      onClick={finish}
    >
      <div ref={topPanelRef} className="splash-panel splash-panel-top" />
      <div ref={bottomPanelRef} className="splash-panel splash-panel-bottom" />
      <div className="splash-center">
        <div className="splash-lockup">
          <div className="splash-stage">
            <div ref={glowRef} className="splash-glow" />
            <span className="splash-tick splash-tick-tl" />
            <span className="splash-tick splash-tick-tr" />
            <span className="splash-tick splash-tick-bl" />
            <span className="splash-tick splash-tick-br" />
            <div ref={logoWrapRef} className="splash-logo-wrap">
              <Image
                src={site.logoLight}
                alt=""
                width={430}
                height={323}
                priority
                draggable={false}
                className="splash-logo-img splash-logo-light"
              />
              <Image
                src={site.logoDark}
                alt=""
                width={430}
                height={323}
                priority
                draggable={false}
                className="splash-logo-img splash-logo-dark"
              />
            </div>
          </div>
          <div ref={metaRef} className="splash-meta">
            <div className="splash-progress-track">
              <div ref={progressFillRef} className="splash-progress-fill" />
            </div>
            <div className="splash-telemetry">
              <span>JULIAN MARTIR</span>
              <span ref={countRef} className="splash-count">00%</span>
            </div>
          </div>
        </div>
      </div>
      <span ref={skipRef} className="splash-skip">Click or press Esc to skip</span>
    </div>
  );
}
