"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { site } from "@/data/site";
import { Icon } from "@/components/ui/Icon";

function Matrix() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const symbols = ["0", "1", "{", "}", "<", ">", "/", "="];
    let timer: ReturnType<typeof setInterval> | undefined;
    let visible = false;
    let frame = 0;
    const draw = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (!width || !height || reducedMotion.matches) return;
      if (element.width !== width) element.width = width;
      if (element.height !== height) element.height = height;
      context.clearRect(0, 0, width, height);
      const styles = getComputedStyle(element);
      context.font = `11px ${styles.fontFamily}`;
      context.fillStyle = styles.getPropertyValue("--accent").trim();
      const minimum = Number(styles.getPropertyValue("--matrix-min"));
      const maximum = Number(styles.getPropertyValue("--matrix-max"));
      for (let x = 12; x < width; x += 24) {
        for (let y = 14; y < height; y += 24) {
          const seed = (x * 13 + y * 7 + Math.floor(frame / 2)) % 23;
          if (seed < 12) continue;
          context.globalAlpha = minimum + (maximum - minimum) * (seed % 5) / 4;
          context.fillText(symbols[seed % symbols.length], x, y);
        }
      }
      context.globalAlpha = 1;
      frame++;
    };
    const sync = () => {
      if (timer) clearInterval(timer);
      timer = undefined;
      if (reducedMotion.matches) {
        context.clearRect(0, 0, element.width, element.height);
        return;
      }
      if (visible && !document.hidden) {
        draw();
        timer = setInterval(draw, 1100);
      }
    };
    const intersection = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      sync();
    });
    const resize = new ResizeObserver(() => {
      if (visible && !document.hidden) draw();
    });
    intersection.observe(element);
    resize.observe(element);
    reducedMotion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      if (timer) clearInterval(timer);
      intersection.disconnect();
      resize.disconnect();
      reducedMotion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return <canvas ref={canvas} className="matrix" aria-hidden="true" />;
}

function PortraitCard() {
  const card = useRef<HTMLDivElement>(null);
  const [interactive, setInteractive] = useState(false);
  const [locked, setLocked] = useState(false);
  const [revealing, setRevealing] = useState(false);
  useEffect(() => {
    const interaction = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const sync = () => {
      setInteractive(interaction.matches);
      if (!interaction.matches) setLocked(false);
    };
    sync();
    interaction.addEventListener("change", sync);
    return () => interaction.removeEventListener("change", sync);
  }, []);
  const moveReveal = (event: PointerEvent<HTMLButtonElement>) => {
    if (locked || !card.current || event.pointerType === "touch") return;
    const bounds = card.current.getBoundingClientRect();
    card.current.style.setProperty("--reveal-x", `${event.clientX - bounds.left}px`);
    card.current.style.setProperty("--reveal-y", `${event.clientY - bounds.top}px`);
  };
  return <div ref={card} className={`portrait-card${locked ? " is-locked" : ""}${revealing ? " is-revealing" : ""}`}>
    <Image className="portrait-photo" src={site.portrait} alt={site.portraitAlt} fill priority sizes="(max-width: 600px) 310px, (max-width: 900px) 340px, 430px" />
    {interactive && <>
      <div className="portrait-graphite" aria-hidden="true">
        <Image className="portrait-photo" src={site.portrait} alt="" fill sizes="(max-width: 600px) 310px, (max-width: 900px) 340px, 430px" />
      </div>
      <button className="portrait-control" aria-label={site.imageEffectLabel} aria-pressed={locked}
        onPointerMove={moveReveal} onPointerDown={moveReveal}
        onPointerEnter={event => { if (event.pointerType !== "touch") setRevealing(true); }}
        onPointerLeave={() => setRevealing(false)}
        onClick={event => {
          if ("pointerType" in event.nativeEvent && event.nativeEvent.pointerType === "touch") return;
          setLocked(value => !value);
        }} />
    </>}
  </div>;
}

export function Hero() {
  return <section id="top" className="hero">
    <Matrix />
    <div className="hero-layout shell">
      <div className="hero-copy">
        <h1><span className="hero-word">{site.firstName}</span><br /><em className="hero-word second">{site.lastName}<span className="name-period">.</span></em></h1>
        <p className="hero-role">{site.role}</p>
        <p className="hero-description">{site.heroDescription}</p>
        <div className="hero-actions">
          <a className="button primary" href="#work">{site.ui.viewProjects}<Icon name="arrow" /></a>
          <a className="button secondary" href={site.cvUrl} download={site.cvFileName}>{site.ui.downloadCv}<Icon name="download" /></a>
        </div>
      </div>
      <div className="hero-art"><PortraitCard /></div>
      <div className="hero-bottom"><span className="eyebrow">{site.introduction}</span></div>
    </div>
  </section>;
}
