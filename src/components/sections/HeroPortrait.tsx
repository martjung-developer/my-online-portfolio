"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from "react";
import { hero } from "@/data/hero";

const orbitIcons = ["code.png", "css.png", "docker.png", "flutter.png", "html.png", "js.png", "python.png", "react.png", "ts.png"] as const;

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

function CodeCard() {
  return <div className="hero-code-card" aria-hidden="true">
    <div className="code-window-dots"><i /><i /><i /></div>
    <pre>{hero.code.map((line, index) => <span className="code-line" key={line} style={{ "--line": index } as CSSProperties}>
      {line.split(/("[^"]*")/g).map((part, position) => <span key={position} className={part.startsWith('"') ? "code-string" : "code-key"}>{part}</span>)}
    </span>)}</pre>
  </div>;
}

export function HeroPortrait() {
  const visual = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLSpanElement>(null);
  const origin = useRef<number | "center">("center");
  const [index, setIndex] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [inView, setInView] = useState(true);
  const [photosReady, setPhotosReady] = useState(false);
  const reduced = useSyncExternalStore(subscribeToMotion, motionPreference, serverMotionPreference);
  const advance = useCallback((selected?: number) => {
    setTarget(current => current === null ? (selected ?? (index + 1) % hero.images.length) : current);
  }, [index]);
  useEffect(() => {
    const element = visual.current;
    if (!element) return;
    const observer = new IntersectionObserver(entries => setInView(entries[0].isIntersecting));
    observer.observe(element);
    const onVisibility = () => setPageVisible(!document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", onVisibility); };
  }, []);
  useEffect(() => {
    let cancelled = false;
    const loads = hero.images.map(photo => new Promise<void>(resolve => {
      const image = new window.Image();
      image.onload = () => resolve();
      image.onerror = () => resolve();
      image.src = photo.src;
    }));
    void Promise.all(loads).then(() => { if (!cancelled) setPhotosReady(true); });
    return () => { cancelled = true; };
  }, []);
  useEffect(() => {
    if (hovered || !pageVisible || !inView || target !== null) return;
    const timer = setTimeout(() => advance(), 5000);
    return () => clearTimeout(timer);
  }, [hovered, pageVisible, inView, target, advance]);
  useEffect(() => {
    if (target === null || !photosReady) return;
    const finish = () => { setIndex(target); setTarget(null); };
    if (reduced) {
      const timer = setTimeout(finish, 220);
      return () => clearTimeout(timer);
    }
    let cancelled = false;
    let revert: (() => void) | undefined;
    const start = async () => {
      const { gsap } = await import("gsap");
      if (cancelled || !grid.current) return;
      const context = gsap.context(() => {
        gsap.fromTo(".collage-tile", { opacity: 0, scale: 0.96 }, {
          opacity: 1, scale: 1, duration: 0.58, ease: "power1.out",
          stagger: { grid: [8, 6], from: origin.current, amount: 0.32 },
          onComplete: finish,
        });
      }, grid.current);
      revert = () => context.revert();
    };
    void start().catch(() => { if (!cancelled) finish(); });
    return () => { cancelled = true; revert?.(); };
  }, [target, reduced, photosReady]);
  const setOrigin = (event: PointerEvent<HTMLButtonElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const column = Math.min(5, Math.max(0, Math.floor((event.clientX - bounds.left) / bounds.width * 6)));
    const row = Math.min(7, Math.max(0, Math.floor((event.clientY - bounds.top) / bounds.height * 8)));
    origin.current = row * 6 + column;
  };
  const moveFloat = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--float-x", `${((event.clientX - bounds.left) / bounds.width - 0.5) * 10}px`);
    event.currentTarget.style.setProperty("--float-y", `${((event.clientY - bounds.top) / bounds.height - 0.5) * 10}px`);
  };
  return <div ref={visual} className={`hero-visual${pageVisible && inView ? "" : " animations-paused"}`}
    onPointerMove={moveFloat} onPointerLeave={event => {
      event.currentTarget.style.setProperty("--float-x", "0px");
      event.currentTarget.style.setProperty("--float-y", "0px");
    }}>
    <CodeCard />
    <div className="hero-portrait-stage">
    <svg className="saturn-ring saturn-ring-back" viewBox="0 0 560 160" aria-hidden="true"><path d="M 0 80 A 280 80 0 0 0 560 80" /></svg>
    <div className="hero-icon-orbit is-back" aria-hidden="true">
      {orbitIcons.map((icon, position, icons) => {
        const angle = position * 360 / icons.length;
        return <span key={icon} className={`hero-orbit-icon${icon === "docker.png" ? " is-docker" : ""}`} style={{ left: `${(50 + Math.cos(angle * Math.PI / 180) * 50).toFixed(3)}%`, top: `${(50 + Math.sin(angle * Math.PI / 180) * 50).toFixed(3)}%`, "--phase-delay": `${-position * 52 / icons.length}s` } as CSSProperties}>
          <Image src={`/images/logos/3d-icons/${icon}`} alt="" width={54} height={54} className={`hero-orbit-image${icon === "docker.png" ? " is-docker" : ""}`} />
        </span>;
      })}
    </div>
    <div className="portrait-frame">
      <button className={`hero-portrait${hero.images[index].cutout ? " is-cutout" : " is-photo"}`} aria-label={hero.portraitLabel}
        onPointerEnter={event => {
          if (event.pointerType === "mouse") {
            setHovered(true);
            if (!reduced) { setOrigin(event); advance(); }
          }
        }}
        onPointerLeave={() => setHovered(false)}
        onClick={event => {
          if (event.detail) {
            const bounds = event.currentTarget.getBoundingClientRect();
            const column = Math.min(5, Math.max(0, Math.floor((event.clientX - bounds.left) / bounds.width * 6)));
            const row = Math.min(7, Math.max(0, Math.floor((event.clientY - bounds.top) / bounds.height * 8)));
            origin.current = row * 6 + column;
          } else origin.current = "center";
          advance();
        }}>
        <span className={`portrait-surface ${hero.images[index].cutout ? "is-cutout" : "is-photo"}`}>
          <Image src={hero.images[index].src} alt="Julian Martir" fill priority={index === 0}
            sizes="(max-width: 700px) 65vw, (max-width: 1000px) 32vw, 400px" className="hero-portrait-image" />
        </span>
        {target !== null && (reduced
          ? <span className={`portrait-surface portrait-crossfade ${hero.images[target].cutout ? "is-cutout" : "is-photo"}`}>
              <Image src={hero.images[target].src} alt="" fill sizes="(max-width: 700px) 65vw, 400px" className="hero-portrait-image" />
            </span>
          : <span className="collage-grid" ref={grid} aria-hidden="true">
              {Array.from({ length: 48 }, (_, tile) => <span className="collage-tile" key={tile}>
                <span className={`collage-surface ${hero.images[target].cutout ? "is-cutout" : "is-photo"}`}
                  style={{ left: `-${tile % 6 * 100}%`, top: `-${Math.floor(tile / 6) * 100}%` }}>
                  <span className="collage-image" style={{ backgroundImage: `url("${hero.images[target].src}")` }} />
                </span>
              </span>)}
            </span>)}
      </button>
    </div>
    <svg className="saturn-ring saturn-ring-front" viewBox="0 0 560 160" aria-hidden="true"><path d="M 0 80 A 280 80 0 0 1 560 80" /></svg>
    <div className="hero-icon-orbit is-front" aria-hidden="true">
      {orbitIcons.map((icon, position, icons) => {
        const angle = position * 360 / icons.length;
        return <span key={icon} className={`hero-orbit-icon${icon === "docker.png" ? " is-docker" : ""}`} style={{ left: `${(50 + Math.cos(angle * Math.PI / 180) * 50).toFixed(3)}%`, top: `${(50 + Math.sin(angle * Math.PI / 180) * 50).toFixed(3)}%`, "--phase-delay": `${-position * 52 / icons.length}s` } as CSSProperties}>
          <Image src={`/images/logos/3d-icons/${icon}`} alt="" width={54} height={54} className={`hero-orbit-image${icon === "docker.png" ? " is-docker" : ""}`} />
        </span>;
      })}
    </div>
    <div className="portrait-dots">
      {hero.images.map((image, position) => <button key={image.src} aria-label={`Show portrait ${position + 1}`}
        aria-pressed={index === position} onClick={() => { origin.current = "center"; if (position !== index) advance(position); }} />)}
    </div>
    </div>
  </div>;
}
