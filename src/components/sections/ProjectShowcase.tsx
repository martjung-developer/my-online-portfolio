"use client";

import { useEffect, useRef } from "react";

export type ShowcaseProject = {
  title: string;
  summary: string;
  built: string;
  tags: string[];
  image: string;
  demo?: string;
  github?: string;
};

const STACKED = "(max-width: 800px), (max-height: 600px), (prefers-reduced-motion: reduce)";
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => value * value * (3 - 2 * value);

export default function ProjectShowcase({ projects }: { projects: ShowcaseProject[] }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const stacked = window.matchMedia(STACKED);
    const stage = element.querySelector<HTMLElement>(".ps-stage")!;
    const phone = element.querySelector<HTMLElement>(".ps-phone")!;
    const shots = element.querySelectorAll<HTMLElement>(".ps-shot");
    const cards = element.querySelectorAll<HTMLElement>(".ps-card");
    const count = projects.length;
    let current = -1;
    let frame = 0;

    const reset = () => {
      [stage, phone, ...shots, ...cards].forEach((node) => node.removeAttribute("style"));
      current = -1;
    };

    const draw = () => {
      if (stacked.matches) return;
      const goal = Math.max(0, -element.getBoundingClientRect().top / window.innerHeight);
      current = current < 0 ? goal : current + (goal - current) * 0.12;
      if (Math.abs(goal - current) < 0.001) current = goal;

      const step = Math.min(count - 1, Math.floor(current));
      const turn = step < count - 1 ? ease(clamp((current - step - 0.65) / 0.35)) : 0;
      const position = step + turn;
      const from = step % 2 ? -1 : 1;
      const side = from * (1 - 2 * turn);

      stage.style.opacity = String(1 - clamp((current - count) / 0.35));
      stage.style.visibility = current > count + 0.35 ? "hidden" : "visible";
      phone.style.transform = `translateX(${side * 24}vw) rotateY(${side * -22}deg) rotateX(4deg)`;

      shots.forEach((shot, i) => {
        shot.style.opacity = String(clamp(1 - Math.abs(position - i)));
      });
      cards.forEach((card, i) => {
        const shown = clamp(1 - Math.abs(position - i) * 2);
        card.style.opacity = String(shown);
        card.style.visibility = shown ? "visible" : "hidden";
        card.style.transform = `translateY(calc(-50% + ${(1 - shown) * 24}px))`;
      });

      if (current !== goal) frame = requestAnimationFrame(draw);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    const change = () => {
      cancelAnimationFrame(frame);
      reset();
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
  }, [projects]);

  return (
    <div ref={root} className="ps" style={{ height: `${(projects.length + 1.4) * 100}svh` }}>
      <style>{css}</style>
      <div className="ps-stage">
        <div className="ps-phone" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} className="ps-edge" style={{ transform: `translateZ(${-i - 1}px)` }} />
          ))}
          <div className="ps-face">
            <div className="ps-screen">
              {projects.map((project, i) => (
                <img key={project.title} className="ps-shot" src={project.image} alt="" style={{ opacity: i ? 0 : 1 }} />
              ))}
              <span className="ps-island" />
            </div>
          </div>
        </div>
        {projects.map((project, i) => (
          <article key={project.title} className={`ps-card ${i % 2 ? "ps-right" : "ps-left"}`}>
            <img className="ps-inline" src={project.image} alt={`${project.title} screenshot`} loading="lazy" />
            <p>{String(i + 1).padStart(2, "0")}</p>
            <h3>{project.title}</h3>
            <p>{project.summary}</p>
            <h4>How I built it</h4>
            <p>{project.built}</p>
            <ul>
              {project.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <div className="ps-links">
              {project.demo && <a href={project.demo} target="_blank" rel="noreferrer">Live demo ↗</a>}
              {project.github && <a href={project.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

const css = `
.ps { position: relative; color: var(--foreground); }
.ps-stage { position: sticky; top: 0; height: 100svh; display: grid; place-items: center; padding-top: 80px; perspective: 1400px; }
.ps-phone { position: relative; height: min(70svh, 640px); aspect-ratio: 9 / 19; transform-style: preserve-3d; }
.ps-edge, .ps-face { position: absolute; inset: 0; border-radius: 44px; }
.ps-edge { background: #5d6068; border: 1px solid #8b8f98; }
.ps-face { background: #050507; padding: 9px; border: 2px solid #777b84; }
.ps-screen { position: relative; height: 100%; overflow: hidden; border-radius: 34px; background: #0a0a0a; }
.ps-shot { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.ps-island { position: absolute; top: 9px; left: 50%; translate: -50% 0; width: 30%; height: 22px; border-radius: 20px; background: #000; }
.ps-card { position: absolute; top: calc(50% + 40px); width: min(38vw, 520px); transform: translateY(-50%); }
.ps-card:not(:first-of-type) { opacity: 0; visibility: hidden; }
.ps-left { left: 7vw; }
.ps-right { right: 7vw; }
.ps-card h3 { font-size: clamp(2rem, 3.4vw, 3.25rem); line-height: 1.1; margin: 4px 0 12px; }
.ps-card h4 { font-weight: 600; margin-top: 16px; }
.ps-card ul { display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0; padding: 0; list-style: none; }
.ps-card li { border: 1px solid color-mix(in srgb, currentColor 25%, transparent); border-radius: 99px; padding: 4px 12px; font-size: 0.8rem; }
.ps-links { display: flex; gap: 24px; font-weight: 600; }
.ps-inline { display: none; }
@media ${STACKED} {
  .ps { height: auto !important; }
  .ps-stage { position: static; display: block; height: auto; padding: 24px; }
  .ps-phone { display: none; }
  .ps-card, .ps-card:not(:first-of-type) { position: static; width: auto; transform: none; opacity: 1; visibility: visible; margin-bottom: 64px; }
  .ps-inline { display: block; max-width: 100%; max-height: 420px; margin: 0 auto 20px; border-radius: 16px; }
}
`;
