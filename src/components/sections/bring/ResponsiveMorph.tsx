"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";

const MIN_PERCENT = 38;
const MAX_PERCENT = 100;
const MOBILE_BREAKPOINT = 62;

function SkeletonContent({ compact }: { compact: boolean }) {
  return (
    <div className="flex h-full flex-col gap-2 p-2.5">
      <div className="flex items-center justify-between">
        <span className="h-1.5 w-10 rounded-full bg-[var(--accent)]/70" />
        <span className="h-1.5 w-5 rounded-full bg-[var(--line)]" />
      </div>
      <div
        className="grid flex-1 gap-1.5"
        style={{
          gridTemplateColumns: compact ? "1fr" : "repeat(3, minmax(0, 1fr))",
        }}
      >
        <div className="rounded-md border border-[var(--line)] bg-[var(--bg)]/80" />
        <div className="rounded-md border border-[var(--line)] bg-[var(--bg)]/80" />
        {!compact && <div className="rounded-md border border-[var(--line)] bg-[var(--bg)]/80" />}
      </div>
      <div className="h-5 w-16 rounded-full bg-[var(--accent)]" />
    </div>
  );
}

export function ResponsiveMorph() {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const hintedRef = useRef(false);
  const [percent, setPercent] = useState(100);
  const [isStatic, setIsStatic] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)");
    const update = () => setIsStatic(reduced.matches || coarse.matches);
    update();
    reduced.addEventListener("change", update);
    coarse.addEventListener("change", update);
    return () => {
      reduced.removeEventListener("change", update);
      coarse.removeEventListener("change", update);
    };
  }, []);

  useGSAP(
    () => {
      const root = containerRef.current;
      const frame = frameRef.current;
      if (!root || !frame || isStatic || hintedRef.current) return;

      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting) || hintedRef.current) return;
          hintedRef.current = true;
          observer.disconnect();
          const proxy = { value: 100 };
          gsap.to(proxy, {
            value: 44,
            duration: 0.9,
            ease: "power2.inOut",
            onUpdate: () => setPercent(Math.round(proxy.value)),
            onComplete: () => {
              gsap.to(proxy, {
                value: 100,
                duration: 0.9,
                ease: "power2.inOut",
                onUpdate: () => setPercent(Math.round(proxy.value)),
              });
            },
          });
        },
        { threshold: 0.4 }
      );
      observer.observe(root);
      return () => observer.disconnect();
    },
    { scope: containerRef, dependencies: [isStatic] }
  );

  const clampPercent = (next: number) => Math.max(MIN_PERCENT, Math.min(MAX_PERCENT, next));

  const updateFromClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const raw = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setPercent(clampPercent(Math.round(raw)));
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromClientX(event.clientX);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(event.clientX);
  };

  const onPointerUp = () => {
    draggingRef.current = false;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      setPercent((prev) => clampPercent(prev - 6));
    } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      setPercent((prev) => clampPercent(prev + 6));
    } else if (event.key === "Home") {
      event.preventDefault();
      setPercent(MIN_PERCENT);
    } else if (event.key === "End") {
      event.preventDefault();
      setPercent(MAX_PERCENT);
    }
  };

  const compact = percent < MOBILE_BREAKPOINT;

  return (
    <div
      ref={containerRef}
      className="relative flex h-full min-h-[190px] w-full flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--accent-soft)]/50 p-3.5"
    >
      {isStatic ? (
        <div className="flex flex-1 items-end justify-center gap-3 py-1">
          <div className="h-[112px] flex-1 max-w-[180px] rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-sm">
            <SkeletonContent compact={false} />
          </div>
          <div className="h-[112px] w-[62px] flex-none rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-sm">
            <SkeletonContent compact />
          </div>
        </div>
      ) : (
        <div ref={trackRef} className="relative flex flex-1 items-center py-1">
          <div
            ref={frameRef}
            className="relative h-[116px] overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-sm transition-[width] duration-150"
            style={{ width: `${percent}%` }}
          >
            <SkeletonContent compact={compact} />
            <div
              role="slider"
              tabIndex={0}
              aria-label="Resize preview frame between laptop and phone width"
              aria-valuemin={MIN_PERCENT}
              aria-valuemax={MAX_PERCENT}
              aria-valuenow={percent}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onKeyDown={onKeyDown}
              className="absolute inset-y-0 right-0 flex w-4 cursor-ew-resize items-center justify-center bg-[var(--accent-soft)]/80 hover:bg-[var(--accent)]/20 focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:-outline-offset-2"
            >
              <span className="h-7 w-1 rounded-full bg-[var(--accent)]/70" />
            </div>
          </div>
        </div>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {["Web", "Mobile", "Installable PWA"].map((chip) => (
          <span
            key={chip}
            className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--text)]"
          >
            {chip}
          </span>
        ))}
      </div>
    </div>
  );
}
