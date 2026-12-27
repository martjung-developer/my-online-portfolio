"use client";

import { useEffect, useRef } from "react";

export type GalleryPhoto = { src: string; alt: string };

const QUOTE =
  "I don't just code websites and design their pages. I live with different goals, playing different versions of myself.";
const ACCENT = new Set([12, 13, 16, 17, 18]);
const STACKED = "(max-width: 800px), (prefers-reduced-motion: reduce)";
const FIRST_FLIGHT = 2.2;
const GAP = 0.45;
const FLIGHT = 1.6;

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
  const middle = photos.slice(1, -1);
  const end = FIRST_FLIGHT + Math.max(0, middle.length - 1) * GAP + FLIGHT;
  const screens = end + 4;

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
      const card = Math.min(width, height) * 0.26;

      intro.style.transform = `translateY(${-clamp((t - 0.2) / 0.9) * height}px)`;

      const rise = ease(clamp((t - 0.2) / 0.9));
      const shrink = ease(clamp((t - 1.3) / 0.9));
      const leave = ease(clamp((t - FIRST_FLIGHT) / 0.7));
      first.style.width = `${mix(width, card, shrink)}px`;
      first.style.height = `${mix(height, card, shrink)}px`;
      first.style.transform = `translate(-50%, -50%) translate(${-leave * width * 0.5}px, ${(1 - rise) * height + leave * height * 0.45}px) rotate(${-leave * 25}deg)`;
      first.style.opacity = String(1 - leave);
      first.style.visibility = leave < 1 ? "visible" : "hidden";

      flyers.forEach((flyer, i) => {
        const q = (t - FIRST_FLIGHT - i * GAP) / FLIGHT;
        const shown = q > 0 && q < 1;
        flyer.style.visibility = shown ? "visible" : "hidden";
        if (!shown) return;
        const angle = i * 2.4 + 0.6;
        const x = Math.cos(angle) * width * mix(0.08, 0.34, q);
        const y = Math.sin(angle) * height * mix(0.08, 0.34, q);
        flyer.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${mix(-1400, 450, q)}px) rotateY(${-Math.cos(angle) * 40}deg) rotateX(${Math.sin(angle) * 28}deg)`;
        flyer.style.opacity = String(clamp(q / 0.25) * clamp((1 - q) / 0.2));
        flyer.style.filter = `blur(${Math.abs(q - 0.6) * 7}px)`;
      });

      const arrive = ease(clamp((t - end + 0.6) / 1));
      const shift = ease(clamp((t - end - 0.5) / 0.6));
      last.style.width = `${card}px`;
      last.style.height = `${card * 4 / 3}px`;
      last.style.transform = `translate(-50%, -50%) translate3d(${-shift * width * 0.17}px, 0, ${mix(-1400, 0, arrive)}px)`;
      last.style.opacity = String(clamp(arrive * 2));
      last.style.visibility = arrive > 0 ? "visible" : "hidden";

      const typed = clamp((t - end - 0.6) / 1.2) * letters.length;
      letters.forEach((letter, i) => {
        const shown = clamp(typed - i);
        letter.style.opacity = String(shown);
        letter.style.filter = `blur(${(1 - shown) * 6}px)`;
        letter.style.transform = `translateY(${(1 - shown) * 0.7}em) rotate(${(1 - shown) * 14}deg)`;
      });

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
  }, [photos, end]);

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
          <h2>
            Beyond the <em>code.</em>
          </h2>
        </div>
        {photo(0, "gf-photo gf-first")}
        {middle.map((_, i) => photo(i + 1, "gf-photo gf-flyer"))}
        {photo(photos.length - 1, "gf-photo gf-last")}
        <p className="gf-quote">
          <span className="sr-only">{QUOTE}</span>
          <span aria-hidden="true">
            {QUOTE.split(" ").map((word, i) => (
              <span key={i}>
                {i === 9 && <br />}
                <span
                  className={`gf-word${i < 9 ? " gf-lead" : ""}${ACCENT.has(i) ? " gf-accent" : ""}`}
                >
                  {Array.from(word).map((letter, j) => (
                    <span key={j} className="gf-letter">{letter}</span>
                  ))}
                </span>{" "}
              </span>
            ))}
          </span>
        </p>
      </div>
    </div>
  );
}

const css = `
.gf { position: relative; width: 100%; color: var(--foreground); }
.gf-stage { position: sticky; top: 0; height: 100svh; overflow: hidden; perspective: 1000px; background: transparent; isolation: isolate; }
.gf-intro { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; }
.gf-intro h2 { font-size: clamp(2.5rem, 7vw, 6rem); font-weight: 600; line-height: 1.1; }
.gf-photo { position: absolute; left: 50%; top: 50%; padding: 0; border: 0; overflow: hidden; border-radius: 10px; cursor: pointer; }
.gf-photo img { width: 100%; height: 100%; object-fit: cover; }
.gf-first { width: 100%; height: 100%; transform: translate(-50%, 50%); }
.gf-flyer { width: 24vmin; height: 24vmin; visibility: hidden; }
.gf-last { visibility: hidden; }
.gf-quote { position: absolute; left: 44%; top: 50%; translate: 0 -50%; width: min(50vw, 900px); font-size: clamp(2rem, 3.6vw, 4rem); font-weight: 600; line-height: 1.15; letter-spacing: -0.02em; pointer-events: none; }
.gf-word { display: inline-block; }
.gf-lead { font-size: 0.55em; font-weight: 400; opacity: 0.7; }
.gf-accent { font-style: italic; }
.gf-accent .gf-letter { background: linear-gradient(180deg, var(--foreground) 35%, #7c9cff); -webkit-background-clip: text; background-clip: text; color: transparent; padding-right: 0.04em; }
.gf-letter { display: inline-block; opacity: 0; }
.gf-hint { position: absolute; right: 24px; bottom: 24px; font-size: 0.8rem; opacity: 0.6; }
@media ${STACKED} {
  .gf { height: auto !important; }
  .gf-stage { position: static; height: auto; display: grid; gap: 16px; padding: 64px 20px; }
  .gf-intro { position: static; }
  .gf-photo { position: static; width: 100%; height: auto; aspect-ratio: 4 / 3; transform: none; visibility: visible; }
  .gf-quote { position: static; translate: none; width: auto; }
  .gf-letter { opacity: 1; }
  .gf-quote { font-size: 1.75rem; }
  .gf-hint { display: none; }
}
`;
