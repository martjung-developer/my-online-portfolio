"use client";

import { useEffect, useRef } from "react";

export type GalleryPhoto = { src: string; alt: string };

const QUOTE_LEAD = "I don't just code websites and design pages.";
const QUOTE_MAIN = "I enjoy working with different goals, exploring different versions of myself.";
const STACKED = "(max-width: 800px), (prefers-reduced-motion: reduce)";

const FIRST_FLIGHT = 2.2;
const FIRST_OVERLAP = -0.35;
const GAP = 0.45;
const FLIGHT = 1.6;
const LAST_OFFSET = -0.85; 
const LAST_DURATION = 0.95;
const SHIFT_GAP = 0.15;
const SHIFT_DURATION = 0.7;
const TEXT_GAP = 0.2;
const TEXT_DURATION = 1.4;
const HOLD = 1.8;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => value * value * (3 - 2 * value);
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

export default function GalleryFlyThrough({
  photos,
  onSelect,
}: {
  photos: GalleryPhoto[];
  onSelect?: (index: number) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  const middle = photos.slice(1, -1);
  const flyerStart = FIRST_FLIGHT + FIRST_OVERLAP;
  const end =
    middle.length > 0
      ? flyerStart + (middle.length - 1) * GAP + FLIGHT
      : FIRST_FLIGHT + FLIGHT * 0.5;
  const lastStart = end + LAST_OFFSET;
  const lastCentered = lastStart + LAST_DURATION;
  const shiftStart = lastCentered + SHIFT_GAP;
  const lastSettle = shiftStart + SHIFT_DURATION;
  const textStart = lastSettle + TEXT_GAP;
  const screens = textStart + TEXT_DURATION + HOLD;

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const stacked = window.matchMedia(STACKED);
    const find = (name: string) => element.querySelector<HTMLElement>(name)!;
    const stage = find(".gf-stage");
    const intro = find(".gf-intro");
    const first = find(".gf-first");
    const last = find(".gf-last");
    const flyers = element.querySelectorAll<HTMLElement>(".gf-flyer");
    const letters = element.querySelectorAll<HTMLElement>(".gf-letter");
    let current = -1;
    let frame = 0;

    const draw = () => {
      if (stacked.matches) return;
      const goal = Math.max(0, -element.getBoundingClientRect().top / window.innerHeight);
      current = current < 0 ? goal : current + (goal - current) * 0.14;
      if (Math.abs(goal - current) < 0.001) current = goal;
      const t = current;
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      const card = Math.min(width, height) * 0.34;

      intro.style.transform = `translateY(${-clamp((t - 0.2) / 0.9) * height}px)`;

      const rise = ease(clamp((t - 0.2) / 0.9));
      const shrink = ease(clamp((t - 1.3) / 0.9));
      const firstExit = clamp((t - FIRST_FLIGHT) / (FLIGHT * 0.5));
      const firstRotY = -Math.pow(firstExit, 1.2) * 145;
      const firstRotX = firstExit * 18;
      const firstBlur = Math.pow(firstExit, 1.35) * 14;
      first.style.width = `${mix(width, card, shrink)}px`;
      first.style.height = `${mix(height, card, shrink)}px`;
      first.style.borderRadius = `${mix(0, 14, shrink).toFixed(1)}px`;
      first.style.transform = `translate(-50%, -50%) translate3d(${firstExit * width * 0.08}px, ${(1 - rise) * height - firstExit * height * 0.68}px, ${-firstExit * 180}px) scale(${mix(1, 0.72, firstExit)}) rotateX(${firstRotX.toFixed(2)}deg) rotateY(${firstRotY.toFixed(2)}deg)`;
      first.style.opacity = String(clamp((1 - firstExit) / 0.14));
      first.style.filter = `blur(${firstBlur.toFixed(2)}px)`;
      first.style.visibility = firstExit < 1 ? "visible" : "hidden";

      let activeIndex = 1;
      flyers.forEach((flyer, i) => {
        const q = (t - flyerStart - i * GAP) / FLIGHT;
        if (q >= 0.32) activeIndex = i + 2;
        const shown = q > 0 && q < 1;
        flyer.style.visibility = shown ? "visible" : "hidden";
        if (!shown) return;

        const side = i % 2 === 0 ? -1 : 1;
        const u = (q - 0.5) * 2; 
        const focus = Math.abs(u);
        const x = side * width * mix(0.15, 0.18, (i % 3) / 2);
        const y = mix(height * 0.68, -height * 0.68, q);
        const depth = mix(0, -220, focus * focus);
        const scale = mix(1.0, 0.72, clamp(focus * 1.05));
        const rotateY = -side * Math.sign(u) * Math.pow(focus, 1.2) * 155;
        const rotateX = u * 18;
        const blur = Math.pow(focus, 1.35) * 14;

        flyer.style.width = `${card}px`;
        flyer.style.height = `${card}px`;
        flyer.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${depth}px) scale(${scale}) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
        flyer.style.opacity = String(clamp(q / 0.1) * clamp((1 - q) / 0.1));
        flyer.style.filter = `blur(${blur.toFixed(2)}px)`;
      });

      const arrive = ease(clamp((t - lastStart) / LAST_DURATION));
      const shift = ease(clamp((t - shiftStart) / SHIFT_DURATION));
      if (arrive > 0.25) activeIndex = photos.length;
      const lastSpin = -Math.pow(1 - arrive, 1.2) * 120;
      const cardX = -shift * width * 0.14;
      const cardY = (1 - arrive) * height * 0.68;
      const cardZ = (1 - arrive) * -180;
      const cardBlur = Math.pow(1 - arrive, 1.35) * 12;
      last.style.width = `${card}px`;
      last.style.height = `${card}px`;
      last.style.transform = `translate(-50%, -50%) translate3d(${cardX}px, ${cardY}px, ${cardZ}px) rotateY(${lastSpin.toFixed(2)}deg)`;
      last.style.opacity = String(clamp(arrive / 0.18));
      last.style.filter = `blur(${cardBlur.toFixed(2)}px)`;
      last.style.visibility = arrive > 0 ? "visible" : "hidden";

      const typed = clamp((t - textStart) / TEXT_DURATION) * letters.length;
      letters.forEach((letter, i) => {
        const shown = clamp(typed - i);
        letter.style.opacity = String(shown);
        letter.style.filter = `blur(${((1 - shown) * 6).toFixed(2)}px)`;
        letter.style.transform = `translateY(${((1 - shown) * 0.35).toFixed(3)}em)`;
      });

      if (counter.current && bar.current) {
        const pad = (n: number) => String(n).padStart(2, "0");
        counter.current.textContent = `${pad(activeIndex)} / ${pad(photos.length)}`;
        const progress = clamp((t - FIRST_FLIGHT) / Math.max(0.01, lastCentered - FIRST_FLIGHT));
        bar.current.style.transform = `scaleX(${progress.toFixed(3)})`;
      }

      if (current !== goal) frame = requestAnimationFrame(draw);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    const change = () => {
      cancelAnimationFrame(frame);
      [intro, first, last, ...flyers, ...letters].forEach((node) => node.removeAttribute("style"));
      current = -1;
      update();
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    stacked.addEventListener("change", change);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      stacked.removeEventListener("change", change);
    };
  }, [photos, flyerStart, lastStart, lastCentered, shiftStart, textStart]);

  const photo = (index: number, className: string) => (
    <button
      key={photos[index].src}
      type="button"
      className={className}
      aria-label={`Open ${photos[index].alt}`}
      onClick={() => onSelect?.(index)}
    >
      <img src={photos[index].src} alt={photos[index].alt} loading={index < 3 ? "eager" : "lazy"} />
    </button>
  );

  if (photos.length < 2) return null;

  return (
    <div ref={root} className="gf" style={{ height: `${screens * 100}svh` }}>
      <style>{css}</style>
      <div className="gf-stage">
        <div className="gf-intro">
          <p>07 · GALLERY</p>
          <h2>Beyond the code.</h2>
        </div>
        {photo(0, "gf-photo gf-first")}
        {middle.map((_, i) => photo(i + 1, "gf-photo gf-flyer"))}
        {photo(photos.length - 1, "gf-photo gf-last")}
        <div className="gf-quote">
          <span className="sr-only">{`${QUOTE_LEAD} ${QUOTE_MAIN}`}</span>
          <p className="gf-lead-line" aria-hidden="true">
            {QUOTE_LEAD.split(" ").map((word, i) => (
              <span key={i} className="gf-word">
                {Array.from(word).map((letter, j) => (
                  <span key={j} className="gf-letter">{letter}</span>
                ))}
              </span>
            ))}
          </p>
          <p className="gf-main-line" aria-hidden="true">
            {QUOTE_MAIN.split(" ").map((word, i) => (
              <span key={i} className="gf-word">
                {Array.from(word).map((letter, j) => (
                  <span key={j} className="gf-letter">{letter}</span>
                ))}
              </span>
            ))}
          </p>
        </div>
        <div className="gf-hud" aria-hidden="true">
          <span ref={counter}>01 / {String(photos.length).padStart(2, "0")}</span>
          <span className="gf-progress"><span ref={bar} /></span>
        </div>
      </div>
    </div>
  );
}

const css = `
.gf { position: relative; width: 100%; color: var(--foreground); }
.gf-stage { position: sticky; top: 0; height: 100svh; overflow: hidden; perspective: 900px; background: transparent; isolation: isolate; }
.gf-intro { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; }
.gf-intro h2 { font-size: clamp(2.5rem, 7vw, 6rem); font-weight: 600; line-height: 1.1; }
.gf-photo { position: absolute; left: 50%; top: 50%; padding: 0; border: 0; overflow: hidden; border-radius: 14px; cursor: pointer; backface-visibility: visible; will-change: transform, filter, opacity; }
.gf-photo img { width: 100%; height: 100%; object-fit: cover; }
.gf-first { width: 100%; height: 100%; border-radius: 0; transform: translate(-50%, 50%); }
.gf-flyer { width: 34vmin; height: 34vmin; visibility: hidden; }
.gf-last { width: 34vmin; height: 34vmin; visibility: hidden; }
.gf-quote { position: absolute; left: 51%; top: 50%; translate: 0 -50%; width: min(42vw, 680px); display: flex; flex-direction: column; gap: 1rem; color: var(--foreground); pointer-events: none; }
.gf-lead-line { margin: 0; font-size: clamp(1rem, 1.4vw, 1.35rem); font-weight: 400; line-height: 1.5; letter-spacing: 0.01em; opacity: 0.85; }
.gf-main-line { margin: 0; font-size: clamp(1.75rem, 3.1vw, 3.25rem); font-weight: 600; line-height: 1.22; letter-spacing: -0.02em; }
.gf-word { display: inline-block; margin-right: 0.28em; }
.gf-word:last-child { margin-right: 0; }
.gf-letter { display: inline-block; opacity: 0; color: var(--foreground); }
.gf-hud { position: absolute; right: 24px; bottom: 20px; display: flex; flex-direction: column; align-items: flex-end; gap: 6px; font-size: 11px; letter-spacing: 0.14em; opacity: 0.7; pointer-events: none; }
.gf-progress { width: 64px; height: 1px; background: currentColor; opacity: 0.3; overflow: hidden; }
.gf-progress > span { display: block; width: 100%; height: 100%; background: currentColor; transform-origin: left; transform: scaleX(0); opacity: 1; }
@media ${STACKED} {
  .gf { height: auto !important; }
  .gf-stage { position: static; height: auto; display: grid; gap: 16px; padding: 64px 20px; }
  .gf-intro { position: static; }
  .gf-photo { position: static; width: 100%; height: auto; aspect-ratio: 1 / 1; transform: none; visibility: visible; border-radius: 14px; }
  .gf-quote { position: static; translate: none; width: auto; gap: 0.75rem; margin-top: 8px; }
  .gf-lead-line { font-size: 1rem; }
  .gf-main-line { font-size: 1.65rem; }
  .gf-letter { opacity: 1; }
  .gf-hud { display: none; }
}
`;