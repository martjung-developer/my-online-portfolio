"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent, type WheelEvent } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitText from "@/components/ui/SplitText";
import { HOLD_SECONDS } from "@/lib/motion";
import type { DesignItem } from "@/data/figma";

gsap.registerPlugin(ScrollTrigger);

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function contrastText(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.35 ? "#121214" : "#FFFFFF";
}

function subscribeMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

export function MakeupCarousel({
  items,
  onSelect,
}: {
  items: readonly DesignItem[];
  onSelect: (item: DesignItem) => void;
}) {
  const [active, setActive] = useState(0);
  const [headingDone, setHeadingDone] = useState(false);
  const [fannedOut, setFannedOut] = useState(false);
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true
  );
  const ready = reduced || fannedOut;

  useEffect(() => {
    if (reduced || !headingDone) return;
    const call = gsap.delayedCall(HOLD_SECONDS, () => setFannedOut(true));
    return () => {
      call.kill();
    };
  }, [headingDone, reduced]);
  const sectionRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startX: number; moved: boolean } | null>(null);
  const count = items.length;
  const current = items[active];
  const color = current.color ?? "#1C1D20";
  const ink = contrastText(color);

  const step = (delta: number) => {
    setActive((prev) => (prev + delta + count) % count);
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (reduced || !section) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${count * Math.max(420, window.innerHeight * 0.65)}`,
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: -2,
        onUpdate: (self) => {
          const next = Math.min(count - 1, Math.floor(self.progress * count));
          setActive(next);
        },
      });
    }, section);
    return () => ctx.revert();
  }, [count, reduced]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button > 0) return;
    dragRef.current = { startX: event.clientX, moved: false };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    if (Math.abs(event.clientX - dragRef.current.startX) > 24) {
      dragRef.current.moved = true;
    }
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;
    const dx = event.clientX - drag.startX;
    if (Math.abs(dx) > 48) {
      step(dx < 0 ? 1 : -1);
    }
  };

  const onWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY) && Math.abs(event.deltaX) > 18) {
      event.preventDefault();
      step(event.deltaX > 0 ? 1 : -1);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    }
  };

  return (
    <div
      ref={sectionRef}
      id="makeups"
      className="relative z-10 w-full min-h-[100svh] flex flex-col justify-center overflow-hidden"
      style={{
        paddingTop: "calc(var(--nav-h) + 28px)",
        paddingBottom: "36px",
        backgroundColor: color,
        backgroundImage: `radial-gradient(ellipse 75% 65% at 50% 42%, color-mix(in srgb, ${color} 68%, white 32%), ${color} 62%, color-mix(in srgb, ${color} 72%, black 28%) 100%)`,
        color: ink,
        transition: reduced ? "none" : "background-color 800ms ease, color 400ms ease",
      }}
      onKeyDown={onKeyDown}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Local brand makeups"
    >
      <div className="shell relative z-10 mb-14 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow" style={{ color: ink, opacity: 0.78 }}>04 · Makeups</p>
          <h2
            className="mt-1 flex flex-wrap items-baseline gap-x-[0.25em] text-3xl md:text-5xl font-semibold tracking-tight"
            aria-label="Local Brand Makeups."
            style={{ color: ink }}
          >
            <span aria-hidden="true">
              <SplitText
                tag="span"
                text="Local Brand"
                effect="rise"
                splitType="chars"
                mask
                delay={35}
                duration={0.9}
                trigger="view"
                threshold={0.2}
                rootMargin="-80px"
                staggerFrom="start"
                textAlign="left"
                color={ink}
              />
            </span>
            <span aria-hidden="true" className="italic font-medium">
              <SplitText
                tag="span"
                text="Makeups."
                effect="rise"
                splitType="chars"
                mask
                delay={35}
                duration={0.9}
                trigger="view"
                threshold={0.2}
                rootMargin="-80px"
                staggerFrom="start"
                textAlign="left"
                color={ink}
                onLetterAnimationComplete={() => setHeadingDone(true)}
              />
            </span>
          </h2>
          <div className="mt-1 max-w-xl text-sm italic" style={{ color: ink, opacity: headingDone || reduced ? 0.8 : 0 }}>
            {headingDone || reduced ? (
              <SplitText
                tag="p"
                text="Student concept redesigns. Brands belong to their owners and are not affiliated with this portfolio."
                effect="fade"
                splitType="lines"
                trigger="load"
                textAlign="left"
                color={ink}
              />
            ) : (
              <p>Student concept redesigns. Brands belong to their owners and are not affiliated with this portfolio.</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 pb-1">
          {current.logo && (
            current.slug === "strokes" ? (
              <Image
                src={current.logo}
                alt="Strokes logo"
                width={38}
                height={38}
                className="h-9 w-9 shrink-0 rounded-full object-contain"
              />
            ) : (
              <span
                className="inline-block h-9 w-9 shrink-0"
                aria-hidden="true"
                style={{
                  backgroundColor: ink,
                  WebkitMaskImage: `url(${current.logo})`,
                  WebkitMaskSize: "contain",
                  WebkitMaskRepeat: "no-repeat",
                  WebkitMaskPosition: "center",
                  maskImage: `url(${current.logo})`,
                  maskSize: "contain",
                  maskRepeat: "no-repeat",
                  maskPosition: "center",
                }}
              />
            )
          )}
          <div className="text-left">
            <strong className="block text-base md:text-lg font-semibold leading-tight">{current.title}</strong>
            <span className="text-xs opacity-80">{current.category}</span>
          </div>
          <span className="ml-2 text-xs font-medium tabular-nums opacity-80">
            {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
        </div>
      </div>

      <div
        className="relative mx-auto flex h-[260px] sm:h-[310px] md:h-[min(52vh,460px)] w-full max-w-[1440px] items-center justify-center select-none touch-pan-y"
        style={{ perspective: reduced ? "none" : "2200px" }}
        onPointerDown={ready ? onPointerDown : undefined}
        onPointerMove={ready ? onPointerMove : undefined}
        onPointerUp={ready ? onPointerUp : undefined}
        onPointerCancel={() => { dragRef.current = null; }}
        onWheel={ready ? onWheel : undefined}
      >
        {items.map((item, idx) => {
          let offset = idx - active;
          if (offset > count / 2) offset -= count;
          if (offset < -count / 2) offset += count;
          const abs = Math.abs(offset);
          const isCenter = offset === 0;
          const transform = !ready
            ? "scale(0.85)"
            : reduced
              ? "none"
              : `translateX(${offset * 58}%) translateZ(${-abs * 220}px) rotateY(${-offset * 22}deg) scale(${isCenter ? 1 : Math.max(0.68, 0.9 - abs * 0.12)})`;
          const opacity = !ready ? 0 : reduced ? (isCenter ? 1 : 0) : abs > 2 ? 0 : isCenter ? 1 : 0.72 - abs * 0.18;

          return (
            <button
              key={item.slug}
              type="button"
              onClick={() => {
                if (!ready || dragRef.current?.moved) return;
                if (isCenter) onSelect(item);
                else setActive(idx);
              }}
              aria-label={isCenter ? `Open ${item.title} details` : `Show ${item.title}`}
              className="absolute w-[84vw] md:w-[min(44vw,620px)] aspect-[1515/1080] rounded-2xl overflow-hidden shadow-2xl border border-white/25 bg-neutral-900 cursor-pointer"
              style={{
                transform,
                opacity,
                zIndex: 20 - abs,
                pointerEvents: !ready || (abs > 2 && !isCenter) ? "none" : "auto",
                transition: reduced
                  ? "opacity 300ms ease"
                  : "transform 750ms cubic-bezier(0.22, 1, 0.36, 1), opacity 550ms ease",
              }}
            >
              <Image
                src={item.images[0]}
                alt={`${item.title} redesign preview`}
                fill
                sizes="(max-width: 767px) 84vw, 620px"
                className="object-cover"
                draggable={false}
              />
            </button>
          );
        })}
      </div>

      <div className="shell relative z-10 mt-10 flex justify-center">
        <div className="flex items-center gap-2">
          {items.map((item, idx) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`Go to ${item.title}`}
              aria-current={idx === active ? "true" : undefined}
              className="h-2 rounded-full transition-all cursor-pointer"
              style={{
                width: idx === active ? "24px" : "8px",
                backgroundColor: ink,
                opacity: idx === active ? 1 : 0.4,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
