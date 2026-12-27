"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Layers, PenTool, Smartphone, Sparkles } from "lucide-react";
import { useTheme } from "next-themes";
import { useRef, useSyncExternalStore } from "react";
import { bringCards, type BringCard } from "@/data/bring";
import { site } from "@/data/site";
import { ArchitectureDiagram } from "@/components/sections/bring/ArchitectureDiagram";
import { DesignTokens } from "@/components/sections/bring/DesignTokens";
import { FruitDetectDemo } from "@/components/sections/bring/FruitDetectDemo";
import { ResponsiveMorph } from "@/components/sections/bring/ResponsiveMorph";
import MagicBento, { type MagicBentoItem } from "@/components/ui/MagicBento";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useSmoothScroll } from "@/components/ui/SmoothScroll";

export { Skills } from "@/components/sections/Skills";

gsap.registerPlugin(ScrollTrigger);

function BringIcon({ id }: { id: BringCard["id"] }) {
  switch (id) {
    case "ai-ml":
      return <Sparkles className="h-4 w-4" aria-hidden="true" />;
    case "full-stack":
      return <Layers className="h-4 w-4" aria-hidden="true" />;
    case "cross-platform":
      return <Smartphone className="h-4 w-4" aria-hidden="true" />;
    case "clean-design":
      return <PenTool className="h-4 w-4" aria-hidden="true" />;
  }
}

function BringVisual({ id }: { id: BringCard["id"] }) {
  switch (id) {
    case "ai-ml":
      return <FruitDetectDemo />;
    case "full-stack":
      return <ArchitectureDiagram />;
    case "cross-platform":
      return <ResponsiveMorph />;
    case "clean-design":
      return <DesignTokens />;
  }
}

function CountUpStat({ value, label }: { value: number; label: string }) {
  const numberRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const node = numberRef.current;
      if (!node) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        node.textContent = String(value);
        return;
      }

      const counter = { current: 0 };
      node.textContent = "0";
      gsap.to(counter, {
        current: value,
        duration: 0.9,
        ease: "power2.out",
        snap: { current: 1 },
        onUpdate: () => {
          node.textContent = String(Math.round(counter.current));
        },
        scrollTrigger: {
          trigger: node,
          start: "top 88%",
          once: true,
        },
      });
    },
    { scope: numberRef, dependencies: [value] }
  );

  return (
    <div className="flex items-baseline gap-2">
      <span className="sr-only">
        {value} {label}
      </span>
      <span
        ref={numberRef}
        aria-hidden="true"
        className="text-2xl font-semibold leading-none tracking-tight text-[var(--text)] tabular-nums"
      >
        {value}
      </span>
      <span aria-hidden="true" className="text-xs font-medium text-[var(--muted)]">
        {label}
      </span>
    </div>
  );
}

const ENTRANCE_OFFSETS: readonly { x: number; y: number }[] = [
  { x: -40, y: 0 },
  { x: 40, y: 0 },
  { x: -40, y: 40 },
  { x: 40, y: 40 },
];

export function Experience() {
  const sectionRef = useRef<HTMLElement>(null);
  const { resolvedTheme } = useTheme();
  const { scrollTo } = useSmoothScroll();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const cards = gsap.utils.toArray<HTMLElement>("[data-bring-card]", section);
      if (!cards.length) return;

      if (reduced) {
        gsap.set(cards, { opacity: 1, x: 0, y: 0 });
        return;
      }

      const tl = gsap.timeline({
        paused: true,
        defaults: { duration: 0.7, ease: "power3.out" },
      });

      cards.forEach((card, index) => {
        const offset = ENTRANCE_OFFSETS[index] ?? { x: 0, y: 40 };
        gsap.set(card, { x: offset.x, y: offset.y, opacity: 0 });
        tl.fromTo(
          card,
          { x: offset.x, y: offset.y, opacity: 0 },
          { x: 0, y: 0, opacity: 1, clearProps: "transform" },
          index * 0.08
        );
      });

      let played = false;
      const playOnce = () => {
        if (played) return;
        played = true;
        tl.play(0);
      };

      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top 85%",
        once: true,
        onEnter: playOnce,
        onEnterBack: playOnce,
        onRefresh: (self) => {
          if (ScrollTrigger.isInViewport(section) || self.progress > 0) {
            playOnce();
          }
        },
      });

      if (ScrollTrigger.isInViewport(section)) {
        playOnce();
      }

      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready?.then(refresh).catch(() => {});

      const images = Array.from(section.querySelectorAll("img"));
      const onImageLoad = () => ScrollTrigger.refresh();
      images.forEach((img) => {
        if (!img.complete) img.addEventListener("load", onImageLoad, { once: true });
      });

      return () => {
        images.forEach((img) => img.removeEventListener("load", onImageLoad));
        trigger.kill();
        tl.kill();
      };
    },
    { scope: sectionRef }
  );

  const handleNavigate = (targetSection: string) => {
    const navHeight =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue("--nav-h")
      ) || 88;
    scrollTo(targetSection, -(navHeight + 16));
  };

  const bentoItems: MagicBentoItem[] = bringCards.map((card) => ({
    id: card.id,
    title: card.title,
    ariaLabel: `${card.title}: ${card.description}`,
    colSpan: card.colSpan,
    bringCard: true,
    content: (
      <div className="flex h-full min-h-[300px] flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--muted)]">
          <span className="inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--bg)]/70 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            {card.tag}
          </span>
          <span className="grid h-7 w-7 place-items-center rounded-full border border-[var(--line)] bg-[var(--bg)]/70 text-[var(--text)]">
            <BringIcon id={card.id} />
          </span>
        </div>

        <div className="relative min-h-[190px] flex-[1.25_1_0%]" aria-hidden="true">
          <BringVisual id={card.id} />
        </div>

        <span className="sr-only">{card.visualDescription}</span>

        <div className="mt-auto flex flex-col gap-2">
          <div>
            <h3 className="m-0 text-xl font-semibold tracking-tight text-[var(--text)]">
              {card.title}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
              {card.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <CountUpStat value={card.stat.value} label={card.stat.label} />
            <a
              href={card.targetSection}
              onClick={(event) => {
                event.preventDefault();
                handleNavigate(card.targetSection);
              }}
              className="group inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-2 py-1 text-xs font-semibold text-[var(--text)] transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2"
            >
              {card.linkLabel}
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </div>
    ),
  }));

  const activeTheme = mounted && resolvedTheme === "dark" ? "dark" : "light";

  return (
    <section
      ref={sectionRef}
      className="section shell divided matrix-section"
      id="approach"
      style={{ scrollMarginTop: "calc(var(--nav-h, 88px) + 16px)" }}
    >
      <SectionHeading {...site.sections.approach} />
      <div className="mt-8">
        <MagicBento
          items={bentoItems}
          columns={3}
          rowHeight={340}
          gap={16}
          radius={24}
          theme={activeTheme}
          glowColor={activeTheme === "dark" ? "#F2F2F2" : "#0A0A0A"}
          enableBorderGlow
          enableSpotlight
          spotlightRadius={320}
          intro={false}
          clickEffect={false}
          enableTilt={false}
          enableMagnetism={false}
        />
      </div>
    </section>
  );
}
