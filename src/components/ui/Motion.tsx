"use client";

import { useEffect, useRef } from "react";
import { site } from "@/data/site";

export function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        element.style.animationDelay = `${delay}s`;
        element.classList.add("reveal-visible");
        observer.disconnect();
      }
    }, { threshold: 0.08 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [delay]);
  return <div ref={ref} className={className}>{children}</div>;
}

export function Count({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      let start = 0;
      const tick = (time: number) => {
        if (!start) start = time;
        const progress = Math.min((time - start) / 800, 1);
        element.textContent = String(Math.round(value * progress));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(element);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);
  return <span ref={ref} aria-label={String(value)}>{value}</span>;
}

export function Preloader() {
  const ref = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLElement>(null);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || sessionStorage.getItem("portfolio-visited")) return;
    sessionStorage.setItem("portfolio-visited", "1");
    const element = ref.current;
    if (!element) return;
    element.hidden = false;
    let frame = 0;
    let start = 0;
    const tick = (time: number) => {
      if (!start) start = time;
      const progress = Math.min(100, Math.round((time - start) / 7));
      if (label.current) label.current.textContent = `${progress}%`;
      if (bar.current) bar.current.style.width = `${progress}%`;
      if (progress < 100) frame = requestAnimationFrame(tick);
      else element.hidden = true;
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); element.hidden = true; };
  }, []);
  return <div ref={ref} className="preloader" aria-hidden="true" hidden><span>{site.ui.loading}</span><b ref={label}>0%</b><i ref={bar} /></div>;
}
