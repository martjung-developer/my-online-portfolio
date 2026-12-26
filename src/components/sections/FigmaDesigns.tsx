"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { figmaProjects, makeupBrands, type DesignItem } from "@/data/figma";
import { site } from "@/data/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useSmoothScroll } from "@/components/ui/SmoothScroll";
import TextType from "@/components/ui/TextType";
import SplitText from "@/components/ui/SplitText";
import { HOLD_SECONDS } from "@/lib/motion";
import { DesignModal } from "./DesignModal";
import { MakeupCarousel } from "./MakeupCarousel";

gsap.registerPlugin(ScrollTrigger);

const DESKTOP_PIN = "(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

function subscribeDesktop(callback: () => void) {
  const mq = window.matchMedia(DESKTOP_PIN);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

const allDesigns: readonly DesignItem[] = [...figmaProjects, ...makeupBrands];

export function FigmaDesigns() {
  const { stop, start } = useSmoothScroll();
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const heldRef = useRef(false);
  const [activeScene, setActiveScene] = useState(0);
  const [selected, setSelected] = useState<DesignItem | null>(null);
  const [typingStarted, setTypingStarted] = useState(false);
  const [outroStarted, setOutroStarted] = useState(false);
  const [showSubline, setShowSubline] = useState(false);
  const [showCue, setShowCue] = useState(false);
  const canPin = useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP_PIN).matches,
    () => false
  );

  useEffect(() => {
    if (!typingStarted) return;
    const subTimer = window.setTimeout(() => setShowSubline(true), 200 + 8 * 70);
    const cueTimer = window.setTimeout(() => setShowCue(true), 200 + 8 * 70 + 380);
    return () => {
      window.clearTimeout(subTimer);
      window.clearTimeout(cueTimer);
    };
  }, [typingStarted]);

  useEffect(() => {
    if (!canPin || !pinRef.current || !trackRef.current) return;
    const section = pinRef.current;
    const track = trackRef.current;
    let holdCall: gsap.core.Tween | null = null;

    const releaseHold = () => {
      holdCall?.kill();
      holdCall = null;
      start();
      window.removeEventListener("pointerdown", releaseHold);
      window.removeEventListener("keydown", releaseHold);
    };

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top 60%",
        once: true,
        onEnter: () => setTypingStarted(true),
      });

      const tween = gsap.to(track, {
        x: () => -(track.scrollWidth - window.innerWidth),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: -1,
          end: () => `+=${Math.max(0, track.scrollWidth - window.innerWidth)}`,
          onEnter: () => {
            if (heldRef.current) return;
            heldRef.current = true;
            stop();
            window.addEventListener("pointerdown", releaseHold, { once: true });
            window.addEventListener("keydown", releaseHold, { once: true });
            holdCall = gsap.delayedCall(HOLD_SECONDS, releaseHold);
          },
          onUpdate: (self) => {
            const idx = Math.min(figmaProjects.length - 1, Math.max(0, Math.floor(self.progress * (figmaProjects.length + 1)) - 1));
            setActiveScene(idx);
            if (self.progress >= 0.86) setOutroStarted(true);
          },
        },
      });

      gsap.utils.toArray<HTMLElement>(".figma-scene").forEach((scene) => {
        const media = scene.querySelector(".figma-scene-media");
        if (media) {
          gsap.fromTo(
            media,
            { scale: 0.92, y: 24 },
            {
              scale: 1,
              y: 0,
              ease: "none",
              scrollTrigger: {
                trigger: scene,
                containerAnimation: tween,
                start: "left 85%",
                end: "left 30%",
                scrub: true,
              },
            }
          );
        }
      });
    }, section);

    return () => {
      releaseHold();
      ctx.revert();
    };
  }, [canPin, stop, start]);

  const selectedIndex = selected ? allDesigns.findIndex((item) => item.slug === selected.slug) : -1;

  return (
    <>
      <section id="figma" className="divided relative z-10" style={{ overflow: "visible", background: "var(--bg)" }}>
        {canPin ? (
          <div ref={pinRef} className="relative h-[100svh] w-full overflow-hidden">
            <div
              className="pointer-events-none absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-8"
              style={{ paddingTop: "calc(var(--nav-h) + 12px)" }}
            >
              <div className="flex items-center gap-2 pointer-events-auto">
                {figmaProjects.map((project, idx) => (
                  <span
                    key={project.slug}
                    className="h-1 rounded-full transition-all"
                    style={{
                      width: idx === activeScene ? "28px" : "12px",
                      background: idx === activeScene ? "var(--accent)" : "var(--line)",
                    }}
                  />
                ))}
              </div>
              <span className="text-xs font-medium tabular-nums" style={{ color: "var(--muted)" }}>
                {String(activeScene + 1).padStart(2, "0")} / {String(figmaProjects.length).padStart(2, "0")}
              </span>
            </div>

            <div ref={trackRef} className="flex h-full w-max items-stretch">
              <div
                className="flex h-full w-screen shrink-0 flex-col justify-center px-8 md:px-20"
                style={{ paddingTop: "calc(var(--nav-h) + 24px)" }}
              >
                <p className="eyebrow">{site.sections.figma.label}</p>
                {typingStarted ? (
                  <TextType
                    as="h2"
                    prefix="Figma "
                    text="designs."
                    typingSpeed={70}
                    initialDelay={200}
                    loop={false}
                    mistakes={0.1}
                    cursorStyle="bar"
                    cursorGlide
                    deleteMode="backspace"
                    textColors={["var(--accent)"]}
                    className="figma-typed-heading mt-2 text-4xl sm:text-5xl md:text-7xl font-semibold tracking-tight whitespace-nowrap"
                  />
                ) : (
                  <h2 className="mt-2 text-4xl sm:text-5xl md:text-7xl font-semibold tracking-tight whitespace-nowrap" style={{ opacity: 0 }}>
                    Figma <em className="italic" style={{ color: "var(--accent)" }}>designs.</em>
                  </h2>
                )}
                <p
                  className="mt-4 max-w-md text-base transition-opacity duration-500"
                  style={{ color: "var(--muted)", opacity: showSubline ? 1 : 0 }}
                >
                  A horizontal tour of web, mobile, and concept interfaces designed in Figma.
                </p>
                <span
                  className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] transition-opacity duration-500"
                  style={{ color: "var(--muted)", opacity: showCue ? 1 : 0 }}
                >
                  Scroll →
                </span>
              </div>

              {figmaProjects.map((project, idx) => (
                <div
                  key={project.slug}
                  className="figma-scene flex h-full w-screen shrink-0 items-center px-8 md:px-16"
                  style={{ paddingTop: "calc(var(--nav-h) + 24px)" }}
                >
                  <div className="mx-auto grid w-full max-w-7xl grid-cols-1 md:grid-cols-12 items-center gap-10">
                    <div className="md:col-span-5 flex flex-col items-start gap-3">
                      <span
                        className="text-6xl md:text-8xl font-bold leading-none select-none"
                        style={{ color: "transparent", WebkitTextStroke: "1.5px var(--line)" }}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h3 className="text-3xl md:text-5xl font-semibold" style={{ color: "var(--text)" }}>
                        {project.title}
                      </h3>
                      <span
                        className="rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide"
                        style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--muted)" }}
                      >
                        {project.category} · {project.type}
                      </span>
                      <p className="mt-2 max-w-md text-sm md:text-base leading-relaxed" style={{ color: "var(--muted)" }}>
                        {project.description}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {project.tools.map((tool) => (
                          <span
                            key={tool}
                            className="rounded-full border px-3 py-1 text-xs font-medium"
                            style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--text)" }}
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelected(project)}
                        className="mt-4 rounded-full px-6 py-2.5 text-sm font-medium cursor-pointer"
                        style={{ background: "var(--accent)", color: "var(--button-text)" }}
                      >
                        View case
                      </button>
                    </div>

                    <div className="figma-scene-media md:col-span-7">
                      <button
                        type="button"
                        onClick={() => setSelected(project)}
                        className="relative block w-full aspect-[16/10] rounded-2xl overflow-hidden border cursor-pointer"
                        style={{ borderColor: "var(--line)", background: "var(--surface)" }}
                        aria-label={`Open ${project.title} case study`}
                      >
                        <Image
                          src={project.images[0]}
                          alt={`${project.title} preview`}
                          fill
                          sizes="(max-width: 1200px) 60vw, 760px"
                          className="object-contain"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div
                className="flex h-full w-screen shrink-0 flex-col items-center justify-center text-center px-8"
                style={{ paddingTop: "calc(var(--nav-h) + 24px)" }}
              >
                <p className="eyebrow">Up next</p>
                {outroStarted ? (
                  <SplitText
                    tag="h3"
                    text="Local Brand Makeups"
                    effect="rise"
                    splitType="chars"
                    mask
                    delay={35}
                    duration={0.9}
                    trigger="load"
                    staggerFrom="start"
                    textAlign="center"
                    className="mt-3 text-3xl md:text-5xl font-semibold"
                    color="var(--text)"
                  />
                ) : (
                  <h3 className="mt-3 text-3xl md:text-5xl font-semibold opacity-0" aria-hidden="true">
                    Local Brand Makeups
                  </h3>
                )}
                <span className="mt-6 text-2xl" style={{ color: "var(--muted)" }}>↓</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="shell py-16 space-y-16">
            <SectionHeading {...site.sections.figma} />
            {figmaProjects.map((project, idx) => (
              <article key={project.slug} className="grid grid-cols-1 gap-6 items-center">
                <div
                  className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden border"
                  style={{ borderColor: "var(--line)", background: "var(--surface)" }}
                >
                  <Image
                    src={project.images[0]}
                    alt={`${project.title} preview`}
                    fill
                    sizes="92vw"
                    className="object-contain"
                  />
                </div>
                <div className="flex flex-col items-start gap-2">
                  <span className="eyebrow">{String(idx + 1).padStart(2, "0")} · {project.category} · {project.type}</span>
                  <h3 className="text-2xl font-semibold" style={{ color: "var(--text)" }}>{project.title}</h3>
                  <p className="text-sm" style={{ color: "var(--muted)" }}>{project.description}</p>
                  <button
                    type="button"
                    onClick={() => setSelected(project)}
                    className="mt-2 rounded-full px-5 py-2 text-sm font-medium cursor-pointer"
                    style={{ background: "var(--accent)", color: "var(--button-text)" }}
                  >
                    View case
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <MakeupCarousel items={makeupBrands} onSelect={setSelected} />

      <DesignModal
        item={selected}
        onClose={() => setSelected(null)}
        onPrev={selectedIndex > 0 ? () => setSelected(allDesigns[selectedIndex - 1]) : undefined}
        onNext={selectedIndex >= 0 && selectedIndex < allDesigns.length - 1 ? () => setSelected(allDesigns[selectedIndex + 1]) : undefined}
      />
    </>
  );
}
