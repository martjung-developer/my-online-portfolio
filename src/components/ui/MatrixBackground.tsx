"use client";

import { useEffect, useRef } from "react";

const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ{}[]<>/\\+=*~";

export function MatrixBackground({ className = "", faint = false }: { className?: string; faint?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let isVisible = false;
    let isActive = false;
    let frame = 0;
    let lastPaint = 0;
    let lastChanged = 0;
    let drift = 0;
    let columns: string[][] = [];
    let brightness: number[][] = [];
    let brightRun: { row: number; start: number; length: number; began: number } | null = null;
    let nextRun = 3200;
    const scale = window.devicePixelRatio || 1;
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(bounds.width * scale));
      canvas.height = Math.max(1, Math.round(bounds.height * scale));
      context.setTransform(scale, 0, 0, scale, 0, 0);
      const cellWidth = 16;
      const rows = Math.ceil(bounds.height / 16) + 2;
      columns = Array.from({ length: Math.ceil(bounds.width / cellWidth) }, () => Array.from({ length: rows }, () => alphabet[Math.floor(Math.random() * alphabet.length)]));
      brightness = columns.map(column => column.map(() => Math.random()));
      paint(performance.now(), true);
    };
    const paint = (time: number, staticFrame = false) => {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const cellWidth = 16;
      const cellHeight = 16;
      context.clearRect(0, 0, bounds.width, bounds.height);
      context.font = `12px ${getComputedStyle(document.body).fontFamily}`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      const dark = document.documentElement.dataset.theme === "dark";
      const minimum = .08;
      const maximum = dark ? .30 : .35;
      for (let x = 0; x < columns.length; x++) {
        for (let y = 0; y < columns[x].length; y++) {
          const opacity = (minimum + brightness[x][y] * (maximum - minimum)) * (faint ? .35 : 1);
          context.fillStyle = dark ? `rgba(245,245,245,${opacity})` : `rgba(20,20,20,${opacity})`;
          context.fillText(columns[x][y], x * cellWidth + cellWidth / 2, ((y * cellHeight + drift) % (bounds.height + cellHeight)) - cellHeight / 2);
        }
      }
      if (!staticFrame && time >= nextRun && !brightRun) {
        brightRun = { row: Math.floor(Math.random() * columns[0].length), start: Math.floor(Math.random() * Math.max(1, columns.length - 20)), length: 10 + Math.floor(Math.random() * 11), began: time };
        nextRun = time + 3200 + Math.random() * 2400;
      }
      if (brightRun) {
        const progress = (time - brightRun.began) / 1100;
        const fade = progress < .2 ? progress / .2 : Math.max(0, 1 - (progress - .2) / .8);
        context.fillStyle = dark ? `rgba(245,245,245,${.32 * fade})` : `rgba(40,40,40,${.35 * fade})`;
        for (let x = brightRun.start; x < Math.min(columns.length, brightRun.start + brightRun.length); x++) {
          context.fillText(columns[x][brightRun.row], x * cellWidth + cellWidth / 2, ((brightRun.row * cellHeight + drift) % (bounds.height + cellHeight)) - cellHeight / 2);
        }
        if (progress >= 1) brightRun = null;
      }
      if (!staticFrame && time - lastChanged >= 100) {
        const total = columns.reduce((sum, column) => sum + column.length, 0);
        for (let n = 0; n < Math.max(1, Math.floor(total * .05)); n++) {
          const x = Math.floor(Math.random() * columns.length);
          const y = Math.floor(Math.random() * columns[x].length);
          columns[x][y] = alphabet[Math.floor(Math.random() * alphabet.length)];
          brightness[x][y] = Math.random();
        }
        lastChanged = time;
      }
    };
    const stop = () => {
      isActive = false;
      cancelAnimationFrame(frame);
    };
    const tick = (time: number) => {
      if (!isActive) return;
      if (time - lastPaint >= 50) {
        drift = (drift + .08) % 16;
        paint(time);
        lastPaint = time;
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      stop();
      if (motion.matches) {
        paint(performance.now(), true);
        return;
      }
      if (document.hidden) return;
      isVisible = true;
      const canvases = Array.from(document.querySelectorAll<HTMLCanvasElement>(".matrix-background.matrix-visible"));
      const active = canvases.find(item => item === canvas) === canvases[0];
      canvas.classList.toggle("matrix-active", active);
      if (!active) return;
      isActive = true;
      frame = requestAnimationFrame(tick);
    };
    resize();
    const observer = new IntersectionObserver(entries => {
      isVisible = entries[0].isIntersecting;
      canvas.classList.toggle("matrix-visible", isVisible);
      window.dispatchEvent(new Event("matrixvisibility"));
      sync();
    }, { threshold: .01 });
    observer.observe(canvas);
    const themeObserver = new MutationObserver(() => {
      if (motion.matches) paint(performance.now(), true);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const onVisibility = () => sync();
    const onMatrixVisibility = () => sync();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("matrixvisibility", onMatrixVisibility);
    motion.addEventListener("change", sync);
    return () => {
      stop();
      observer.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("matrixvisibility", onMatrixVisibility);
      motion.removeEventListener("change", sync);
    };
  }, [faint]);
  return <canvas ref={canvasRef} className={`matrix-background ${faint ? "matrix-faint" : ""} ${className}`} aria-hidden="true" />;
}
