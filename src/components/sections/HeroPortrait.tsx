"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import OrbitRings from "@/components/ui/OrbitRings";
import { HeroRefineBackdrop } from "./HeroRefineBackdrop";
import { hero } from "@/data/hero";
import { setActiveHeroPhoto } from "@/lib/active-hero-photo";

const GRID = 6;
const TILES = Array.from({ length: GRID * GRID }, (_, tile) => tile);
const SIZES = "(max-width: 700px) 65vw, (max-width: 1000px) 32vw, 400px";

function subscribeToMotion(callback: () => void) {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  preference.addEventListener("change", callback);
  return () => preference.removeEventListener("change", callback);
}

function motionPreference() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function serverMotionPreference() {
  return true;
}

function photoClass(index: number) {
  return hero.images[index].cutout ? "is-cutout" : "is-photo";
}

function tileAt(event: MouseEvent<HTMLElement>) {
  const bounds = event.currentTarget.getBoundingClientRect();
  const cell = (offset: number, size: number) => Math.min(GRID - 1, Math.max(0, Math.floor((offset / size) * GRID)));
  return cell(event.clientY - bounds.top, bounds.height) * GRID + cell(event.clientX - bounds.left, bounds.width);
}

function CodeCard() {
  return (
    <div className="hero-code-card hero-code-float" style={{ zIndex: 30 }} aria-hidden="true">
      <div className="code-window-dots"><i /><i /><i /></div>
      <pre>
        {hero.code.map((line, index) => (
          <span className="code-line" key={line} style={{ "--line": index } as CSSProperties}>
            {line.split(/("[^"]*")/g).map((part, position) => (
              <span key={position} className={part.startsWith('"') ? "code-string" : "code-key"}>{part}</span>
            ))}
          </span>
        ))}
      </pre>
    </div>
  );
}

export function HeroPortrait() {
  const visual = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLSpanElement>(null);
  const animator = useRef<typeof import("gsap").gsap | null>(null);
  const origin = useRef<number | "center">("center");
  const [index, setIndex] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [inView, setInView] = useState(true);
  const [ready, setReady] = useState(false);
  const [morphPaused, setMorphPaused] = useState(false);
  const reduced = useSyncExternalStore(subscribeToMotion, motionPreference, serverMotionPreference);
  const active = pageVisible && inView;

  useEffect(() => setActiveHeroPhoto(hero.images[index].src), [index]);

  useEffect(() => {
    const pause = () => setMorphPaused(true);
    const resume = () => setMorphPaused(false);
    window.addEventListener("hero-phone-morph-start", pause);
    window.addEventListener("hero-phone-morph-end", resume);
    return () => {
      window.removeEventListener("hero-phone-morph-start", pause);
      window.removeEventListener("hero-phone-morph-end", resume);
    };
  }, []);

  const advance = useCallback((selected?: number) => {
    setTarget(current => current ?? selected ?? (index + 1) % hero.images.length);
  }, [index]);

  useEffect(() => {
    const element = visual.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    const onVisibility = () => setPageVisible(!document.hidden);
    observer.observe(element);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const photos = hero.images.map(photo => new Promise<void>(resolve => {
      const image = new window.Image();
      image.onload = () => resolve();
      image.onerror = () => resolve();
      image.src = photo.src;
    }));
    const library = import("gsap")
      .then(({ gsap }) => { animator.current = gsap; })
      .catch(() => undefined);
    void Promise.all([...photos, library]).then(() => { if (!cancelled) setReady(true); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (hovered || !active || morphPaused || target !== null) return;
    const timer = setTimeout(() => advance(), 5000);
    return () => clearTimeout(timer);
  }, [hovered, active, morphPaused, target, advance]);

  useLayoutEffect(() => {
    if (target === null || !ready) return;
    const finish = () => {
      setIndex(target);
      setTarget(null);
    };
    const gsap = animator.current;
    if (reduced || !gsap || !grid.current) {
      const timer = setTimeout(finish, 0);
      return () => clearTimeout(timer);
    }
    const context = gsap.context(() => {
      gsap.fromTo(".collage-tile", { clipPath: "inset(50% 50% 50% 50%)" }, {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.58,
        ease: "power1.out",
        stagger: { grid: [GRID, GRID], from: origin.current, amount: 0.32 },
        onComplete: finish,
      });
    }, grid.current);
    return () => context.revert();
  }, [target, reduced, ready]);

  const moveFloat = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--float-x", `${((event.clientX - bounds.left) / bounds.width - 0.5) * 10}px`);
    event.currentTarget.style.setProperty("--float-y", `${((event.clientY - bounds.top) / bounds.height - 0.5) * 10}px`);
  };

  const resetFloat = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty("--float-x", "0px");
    event.currentTarget.style.setProperty("--float-y", "0px");
  };

  return (
    <div ref={visual} className={`hero-visual${active ? "" : " animations-paused"}`} onPointerMove={moveFloat} onPointerLeave={resetFloat}>
      <CodeCard />
      <div className="hero-portrait-stage">
        <div className="relative isolate">
          <OrbitRings />
          <div className="portrait-frame" style={{ position: "relative", zIndex: 10, translate: "0 50%" }}>
            <button
              type="button"
              className={`hero-portrait ${photoClass(index)}`}
              aria-label={hero.portraitLabel}
              onPointerEnter={event => {
                if (event.pointerType !== "mouse") return;
                setHovered(true);
                origin.current = tileAt(event);
                advance();
              }}
              onPointerLeave={() => setHovered(false)}
              onClick={event => {
                origin.current = event.detail ? tileAt(event) : "center";
                advance();
              }}
            >
              <span className={`portrait-surface ${photoClass(index)}`}>
                <HeroRefineBackdrop />
                <Image src={hero.images[index].src} alt="Julian Martir" fill priority={index === 0} sizes={SIZES} className="hero-portrait-image" />
              </span>
              {target !== null && ready && !reduced && (
                <span className="collage-grid" ref={grid} aria-hidden="true">
                  {TILES.map(tile => (
                    <span className="collage-tile" key={tile}>
                      <span
                        className={`collage-surface ${photoClass(target)}`}
                        style={{ left: `-${(tile % GRID) * 100}%`, top: `-${Math.floor(tile / GRID) * 100}%` }}
                      >
                        <span className="collage-image">
                          <Image src={hero.images[target].src} alt="" fill sizes={SIZES} className="hero-portrait-image" />
                        </span>
                      </span>
                    </span>
                  ))}
                </span>
              )}
            </button>
          </div>
        </div>
        <div className="portrait-dots">
          {hero.images.map((image, position) => (
            <button
              type="button"
              key={image.src}
              aria-label={`Show portrait ${position + 1}`}
              aria-pressed={index === position}
              onClick={() => {
                origin.current = "center";
                if (position !== index) advance(position);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
