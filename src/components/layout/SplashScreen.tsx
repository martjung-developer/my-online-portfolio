"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useSmoothScroll } from "@/components/ui/SmoothScroll";
import { site } from "@/data/site";
import {
  SPLASH_HERO_RELEASE_SECONDS,
  SPLASH_TOTAL_SECONDS,
} from "@/lib/motion";

const NAME_TEXT = "JULIAN MARTIR";
const TRACK_WIDTH = 480;

function getSlowMultiplier(): number {
  if (process.env.NODE_ENV === "production" || typeof window === "undefined") {
    return 1;
  }
  const params = new URLSearchParams(window.location.search);
  const raw = Number(params.get("slow"));
  return Number.isFinite(raw) && raw > 0 ? raw : 1;
}

function setPageInert(inert: boolean) {
  const targets = document.querySelectorAll<HTMLElement>("header.nav-wrap, main, footer");
  for (const el of targets) {
    if (inert) {
      el.setAttribute("inert", "");
    } else {
      el.removeAttribute("inert");
    }
  }
}

export function SplashScreen() {
  const rootRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const stitchRef = useRef<SVGSVGElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const seamBaseRef = useRef<SVGLineElement>(null);
  const seamClipRectRef = useRef<SVGRectElement>(null);
  const needleRef = useRef<SVGCircleElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const liveRef = useRef<HTMLSpanElement>(null);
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
    if (liveRef.current) {
      liveRef.current.textContent = "Portfolio ready";
    }
    delete document.documentElement.dataset.splash;
    delete document.documentElement.dataset.splashLogo;
    document.body.style.overflow = "";
    setPageInert(false);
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
    setPageInert(true);

    const root = rootRef.current;
    const curtain = curtainRef.current;
    const logo = logoRef.current;
    const nameEl = nameRef.current;
    const stitchEl = stitchRef.current;
    const rowEl = rowRef.current;
    const seamBase = seamBaseRef.current;
    const seamClipRect = seamClipRectRef.current;
    const needle = needleRef.current;
    const countEl = countRef.current;

    if (!root || !curtain || !logo || !nameEl || !stitchEl || !rowEl || !seamBase || !seamClipRect || !needle || !countEl) {
      return;
    }

    const slow = getSlowMultiplier();
    const s = (value: number) => value * slow;
    const releaseAt = s(SPLASH_HERO_RELEASE_SECONDS);
    const totalAt = s(SPLASH_TOTAL_SECONDS);
    const exitDuration = Math.max(0.1, totalAt - releaseAt);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        finish();
      }
    };

    const failsafeTimer = window.setTimeout(finish, s(6000));
    window.addEventListener("keydown", onKeyDown);

    const ctx = gsap.context(() => {
      const letters = root.querySelectorAll<HTMLElement>(".splash-letter-inner");
      const progressState = { p: 0 };

      gsap.set(curtain, { opacity: 1 });
      gsap.set(logo, { opacity: 0, scale: 0.9, x: 0, y: 0 });
      gsap.set([nameEl, stitchEl, rowEl], { opacity: 1 });
      gsap.set(seamBase, { opacity: 0 });
      gsap.set(seamClipRect, { attr: { width: 0 } });
      gsap.set(needle, { opacity: 0, attr: { cx: 0 } });
      gsap.set(letters, { yPercent: 100 });
      countEl.textContent = "000";

      const tl = gsap.timeline({ onComplete: finish });
      timelineRef.current = tl;

      tl.to(logo, { opacity: 1, scale: 1, duration: s(0.6), ease: "power3.out" }, 0);
      tl.to(seamBase, { opacity: 0.4, duration: s(0.6), ease: "power3.out" }, 0);

      tl.to(
        letters,
        {
          yPercent: 0,
          duration: s(0.55),
          stagger: s(0.07),
          ease: "power3.out",
        },
        s(0.4)
      );

      tl.set(needle, { opacity: 1 }, s(0.4));
      tl.to(
        progressState,
        {
          p: 1,
          duration: s(2.0),
          ease: "power2.inOut",
          onUpdate: () => {
            const p = progressState.p;
            const x = p * TRACK_WIDTH;
            seamClipRect.setAttribute("width", String(x));
            needle.setAttribute("cx", String(x));
            if (countRef.current) {
              countRef.current.textContent = String(Math.round(p * 100)).padStart(3, "0");
            }
          },
        },
        s(0.4)
      );

      tl.to(needle, { opacity: 0, duration: s(0.2), ease: "power2.out" }, s(2.55));
      tl.to([nameEl, stitchEl, rowEl], { opacity: 0, duration: s(0.22), ease: "power2.out" }, s(2.6));

      tl.add(() => {
        const logoRect = logo.getBoundingClientRect();
        const centerDy = window.innerHeight / 2 - (logoRect.top + logoRect.height / 2);
        gsap.to(logo, { y: centerDy, scale: 1.08, duration: s(0.32), ease: "power3.out" });
      }, s(2.6));

      tl.add(() => {
        document.documentElement.dataset.splash = "opening";
        const target = document.querySelector<HTMLElement>(".nav-wrap .logo-mark-spin");
        const targetRect = target?.getBoundingClientRect();
        const currentRect = logo.getBoundingClientRect();
        const curX = Number(gsap.getProperty(logo, "x")) || 0;
        const curY = Number(gsap.getProperty(logo, "y")) || 0;

        if (target && targetRect && targetRect.width > 0 && targetRect.height > 0 && currentRect.width > 0 && currentRect.height > 0) {
          document.documentElement.dataset.splashLogo = "hidden";
          const dx = curX + (targetRect.left + targetRect.width / 2 - (currentRect.left + currentRect.width / 2));
          const dy = curY + (targetRect.top + targetRect.height / 2 - (currentRect.top + currentRect.height / 2));
          const targetScale = Math.min(
            (targetRect.width / currentRect.width) * (Number(gsap.getProperty(logo, "scale")) || 1),
            (targetRect.height / currentRect.height) * (Number(gsap.getProperty(logo, "scale")) || 1)
          );
          gsap.to(logo, {
            x: dx,
            y: dy,
            scale: targetScale,
            duration: exitDuration,
            ease: "power4.inOut",
            onComplete: () => {
              delete document.documentElement.dataset.splashLogo;
            },
          });
        } else {
          gsap.to(logo, { opacity: 0, scale: 0.9, duration: exitDuration * 0.8, ease: "power3.inOut" });
        }
      }, releaseAt);

      tl.to(curtain, { opacity: 0, duration: exitDuration * 0.6, ease: "power2.out" }, releaseAt);
    }, root);

    return () => {
      window.clearTimeout(failsafeTimer);
      window.removeEventListener("keydown", onKeyDown);
      ctx.revert();
      timelineRef.current = null;
    };
  }, [stop, finish]);

  if (!mounted) {
    return (
      <span ref={liveRef} className="sr-only" role="status" aria-live="polite">
        Portfolio ready
      </span>
    );
  }

  return (
    <div
      ref={rootRef}
      className="splash-screen"
      role="status"
      aria-live="polite"
      onClick={finish}
    >
      <span ref={liveRef} className="sr-only">Loading portfolio</span>
      <span className="sr-only">Julian Martir, Software Developer</span>
      <div ref={curtainRef} className="splash-curtain" />
      <div className="splash-center">
        <div className="splash-column">
          <div ref={logoRef} className="splash-logo-box">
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

          <div ref={nameRef} className="splash-name" aria-hidden="true">
            {Array.from(NAME_TEXT).map((char, index) => (
              <span key={`${char}-${index}`} className="splash-letter-mask">
                <span className="splash-letter-inner">
                  {char === " " ? "\u00A0" : char}
                </span>
              </span>
            ))}
          </div>

          <svg
            ref={stitchRef}
            className="splash-stitch-svg"
            viewBox={`0 0 ${TRACK_WIDTH} 12`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <clipPath id="splash-stitch-clip">
                <rect ref={seamClipRectRef} x="0" y="0" width="0" height="12" />
              </clipPath>
            </defs>
            <line
              ref={seamBaseRef}
              x1="0"
              y1="6"
              x2={TRACK_WIDTH}
              y2="6"
              stroke="var(--muted)"
              strokeWidth="2"
              strokeDasharray="8 8"
            />
            <line
              x1="0"
              y1="6"
              x2={TRACK_WIDTH}
              y2="6"
              stroke="var(--accent)"
              strokeWidth="2"
              strokeDasharray="8 8"
              clipPath="url(#splash-stitch-clip)"
            />
            <circle
              ref={needleRef}
              cx="0"
              cy="6"
              r="3"
              fill="var(--accent)"
            />
          </svg>

          <div ref={rowRef} className="splash-row">
            <span className="splash-caption">Software Developer</span>
            <span ref={countRef} className="splash-count" aria-hidden="true">000</span>
          </div>
        </div>
      </div>
    </div>
  );
}
