"use client";

import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion } from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { projects } from "@/data/projects";
import { site } from "@/data/site";
import {
  getProjectSkillIds,
  learning,
  skillItems,
  type SkillCategory,
  type SkillItem,
} from "@/data/skills";
import { SHOW_CONNECTIONS } from "@/lib/motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useSmoothScroll } from "@/components/ui/SmoothScroll";

gsap.registerPlugin(ScrollTrigger);

type ViewMode = "category" | "project";
type FilterOption = "All" | SkillCategory;

const CATEGORIES: readonly FilterOption[] = [
  "All",
  "Languages",
  "Frameworks",
  "Backend and APIs",
  "AI/ML",
  "DevOps",
  "Tools",
];

type LineGeometry = {
  id: string;
  d: string;
};

function getProjectThumbnail(slug: string, fallback: string) {
  if (slug === "fruitect") {
    return "/images/projects/fruitect/fruitect-4.png";
  }
  return fallback;
}

function CountNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const node = ref.current;
      if (!node) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        node.textContent = String(value);
        return;
      }
      const counter = { current: 0 };
      gsap.to(counter, {
        current: value,
        duration: 0.6,
        ease: "power2.out",
        snap: { current: 1 },
        onUpdate: () => {
          node.textContent = String(Math.round(counter.current));
        },
      });
    },
    { scope: ref, dependencies: [value] }
  );

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {value}
      </span>
    </>
  );
}

function getTileOffset(index: number) {
  const seed = (index * 37) % 100;
  const x = (seed % 2 === 0 ? 1 : -1) * (24 + (seed % 36));
  const y = (seed % 3 === 0 ? -1 : 1) * (20 + ((seed * 7) % 34));
  const r = (seed % 2 === 0 ? 1 : -1) * (3 + (seed % 9));
  return { x, y, r };
}

function SkillLogoMark({ item }: { item: SkillItem }) {
  const src = `/images/logos/tech-stack/${item.logo}`;

  if (item.logoTone === "mono") {
    return (
      <span
        aria-hidden="true"
        className="block h-8 w-8 flex-none"
        style={{
          backgroundColor: "var(--text)",
          maskImage: `url(${src})`,
          WebkitMaskImage: `url(${src})`,
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
          maskPosition: "center",
          WebkitMaskPosition: "center",
          maskSize: "contain",
          WebkitMaskSize: "contain",
        }}
      />
    );
  }

  if (item.logoTone === "rounded") {
    return (
      <Image
        src={src}
        alt=""
        width={32}
        height={32}
        sizes="32px"
        className="h-8 w-8 flex-none rounded-[6px] object-cover"
      />
    );
  }

  const toneClass =
    item.logoTone === "invert-dark"
      ? "skill-logo-invert-dark"
      : item.logoTone === "shadow-dark"
        ? "skill-logo-shadow-dark"
        : "";

  return (
    <Image
      src={src}
      alt=""
      width={32}
      height={32}
      sizes="32px"
      className={`h-8 w-8 flex-none object-contain ${toneClass}`}
    />
  );
}

export function Skills() {
  const sectionRef = useRef<HTMLElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lineTimerRef = useRef<number | null>(null);
  const activeProjectRef = useRef<string>("metric");

  const { scrollTo } = useSmoothScroll();

  const [viewMode, setViewMode] = useState<ViewMode>("category");
  const [selectedCategory, setSelectedCategory] = useState<FilterOption>("All");
  const [selectedProjectSlug, setSelectedProjectSlug] = useState<string>("metric");
  const [lines, setLines] = useState<LineGeometry[]>([]);
  const [lineProjectKey, setLineProjectKey] = useState<string>("metric");
  const [isRetracting, setIsRetracting] = useState(false);

  const reduced = useSyncExternalStore(
    (cb) => {
      const q = window.matchMedia("(prefers-reduced-motion: reduce)");
      q.addEventListener("change", cb);
      return () => q.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  const isCoarse = useSyncExternalStore(
    (cb) => {
      const q = window.matchMedia("(pointer: coarse)");
      q.addEventListener("change", cb);
      return () => q.removeEventListener("change", cb);
    },
    () => window.matchMedia("(pointer: coarse)").matches,
    () => false
  );

  const isDesktop = useSyncExternalStore(
    (cb) => {
      const q = window.matchMedia("(min-width: 1024px)");
      q.addEventListener("change", cb);
      return () => q.removeEventListener("change", cb);
    },
    () => window.matchMedia("(min-width: 1024px)").matches,
    () => true
  );

  const canShowConnections =
    SHOW_CONNECTIONS && viewMode === "project" && isDesktop && !isCoarse && !reduced;

  const selectedProject = useMemo(
    () => projects.find((project) => project.slug === selectedProjectSlug) ?? projects[0],
    [selectedProjectSlug]
  );

  const litSkillIds = useMemo(() => {
    if (viewMode !== "project") return new Set<string>();
    return new Set(getProjectSkillIds(selectedProject.slug));
  }, [viewMode, selectedProject.slug]);

  const visibleItems = useMemo(() => {
    if (viewMode === "project" || selectedCategory === "All") {
      return [...skillItems];
    }
    return skillItems.filter((item) => item.category === selectedCategory);
  }, [viewMode, selectedCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: skillItems.length };
    for (const item of skillItems) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const liveAnnouncement = useMemo(() => {
    if (viewMode === "project") {
      return `Showing ${litSkillIds.size} technologies for ${selectedProject.title}`;
    }
    if (selectedCategory === "All") {
      return `Showing all ${skillItems.length} technologies`;
    }
    return `Showing ${visibleItems.length} ${selectedCategory}`;
  }, [viewMode, litSkillIds.size, selectedProject.title, selectedCategory, visibleItems.length]);

  const computeLines = useCallback(() => {
    if (!canShowConnections) {
      setLines([]);
      return;
    }
    const overlay = svgRef.current;
    const hub = hubRef.current;
    if (!overlay || !hub) {
      setLines([]);
      return;
    }
    const overlayRect = overlay.getBoundingClientRect();
    const hubRect = hub.getBoundingClientRect();
    const startX = hubRect.right - overlayRect.left;
    const startY = hubRect.top + hubRect.height * 0.5 - overlayRect.top;

    const nextLines: LineGeometry[] = [];
    for (const id of litSkillIds) {
      const tile = tileRefs.current[id];
      if (!tile) continue;
      const tileRect = tile.getBoundingClientRect();
      const endX = tileRect.left - overlayRect.left;
      const endY = tileRect.top + tileRect.height * 0.5 - overlayRect.top;
      const dx = Math.max(40, (endX - startX) * 0.5);
      nextLines.push({
        id,
        d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${(startX + dx).toFixed(1)} ${startY.toFixed(1)}, ${(endX - dx).toFixed(1)} ${endY.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`,
      });
    }
    setLines(nextLines);
    setLineProjectKey(selectedProject.slug);
  }, [canShowConnections, litSkillIds, selectedProject.slug]);

  useEffect(() => {
    if (!canShowConnections) {
      const raf = window.requestAnimationFrame(() => {
        setLines([]);
        setIsRetracting(false);
      });
      return () => window.cancelAnimationFrame(raf);
    }

    if (activeProjectRef.current !== selectedProject.slug && lines.length > 0) {
      activeProjectRef.current = selectedProject.slug;
      const startRaf = window.requestAnimationFrame(() => setIsRetracting(true));
      if (lineTimerRef.current) window.clearTimeout(lineTimerRef.current);
      lineTimerRef.current = window.setTimeout(() => {
        setIsRetracting(false);
        window.requestAnimationFrame(() => computeLines());
      }, 260);
      return () => window.cancelAnimationFrame(startRaf);
    }

    activeProjectRef.current = selectedProject.slug;
    const raf = window.requestAnimationFrame(computeLines);
    return () => window.cancelAnimationFrame(raf);
  }, [canShowConnections, selectedProject.slug, computeLines, lines.length]);

  useEffect(() => {
    if (!canShowConnections) return;
    const wrapper = wrapperRef.current;
    const grid = gridRef.current;
    const hub = hubRef.current;
    const observer = new ResizeObserver(() => {
      window.requestAnimationFrame(computeLines);
    });
    if (wrapper) observer.observe(wrapper);
    if (grid) observer.observe(grid);
    if (hub) observer.observe(hub);
    window.addEventListener("resize", computeLines, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", computeLines);
    };
  }, [canShowConnections, computeLines, selectedProject.slug]);

  useEffect(() => {
    return () => {
      if (lineTimerRef.current) window.clearTimeout(lineTimerRef.current);
    };
  }, []);

  useGSAP(
    () => {
      const svg = svgRef.current;
      if (!svg || !canShowConnections || !lines.length) return;
      const paths = gsap.utils.toArray<SVGPathElement>("path[data-line]", svg);

      paths.forEach((path, index) => {
        const length = path.getTotalLength();
        if (isRetracting) {
          gsap.to(path, {
            strokeDasharray: length,
            strokeDashoffset: length,
            duration: 0.25,
            ease: "power2.in",
          });
          return;
        }
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 0.5,
          delay: index * 0.06,
          ease: "power2.out",
        });
      });
    },
    { scope: svgRef, dependencies: [lines, lineProjectKey, isRetracting, canShowConnections] }
  );

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const tiles = gsap.utils.toArray<HTMLElement>("[data-skill-assemble]", section);
      const panelItems = gsap.utils.toArray<HTMLElement>("[data-skill-panel]", section);

      if (reduced) {
        gsap.set([...tiles, ...panelItems], { opacity: 1, x: 0, y: 0, rotation: 0 });
        return;
      }

      const tl = gsap.timeline({ paused: true });

      panelItems.forEach((el, index) => {
        gsap.set(el, { opacity: 0, y: 18 });
        tl.fromTo(
          el,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", clearProps: "transform" },
          index * 0.08
        );
      });

      tiles.forEach((el, index) => {
        const offset = getTileOffset(index);
        gsap.set(el, { opacity: 0, x: offset.x, y: offset.y, rotation: offset.r });
        tl.fromTo(
          el,
          { opacity: 0, x: offset.x, y: offset.y, rotation: offset.r },
          {
            opacity: 1,
            x: 0,
            y: 0,
            rotation: 0,
            duration: 0.7,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.08 + index * 0.025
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
        start: "top 80%",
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

      return () => {
        trigger.kill();
        tl.kill();
      };
    },
    { scope: sectionRef, dependencies: [reduced] }
  );

  const handleTilePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (isCoarse || reduced) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / Math.max(1, rect.width);
    const py = (event.clientY - rect.top) / Math.max(1, rect.height);
    const rx = (0.5 - py) * 8;
    const ry = (px - 0.5) * 8;
    event.currentTarget.style.transform = `perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  };

  const handleTilePointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.transform = "";
  };

  const handleOpenProject = () => {
    const navHeight =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 88;
    scrollTo("#work", -(navHeight + 16));
  };

  const handleCategoryKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const idx = CATEGORIES.indexOf(selectedCategory);
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      setSelectedCategory(CATEGORIES[(idx + 1) % CATEGORIES.length]);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      setSelectedCategory(CATEGORIES[(idx - 1 + CATEGORIES.length) % CATEGORIES.length]);
    }
  };

  const handleProjectKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const idx = projects.findIndex((project) => project.slug === selectedProjectSlug);
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      setSelectedProjectSlug(projects[(idx + 1) % projects.length].slug);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      setSelectedProjectSlug(projects[(idx - 1 + projects.length) % projects.length].slug);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="section shell divided matrix-section relative"
      style={{ scrollMarginTop: "calc(var(--nav-h, 88px) + 16px)" }}
    >
      <SectionHeading {...site.sections.skills} />

      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>

      <div
        ref={wrapperRef}
        className="relative mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch"
      >
        {canShowConnections && (
          <svg
            ref={svgRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2] h-full w-full overflow-visible"
          >
            {lines.map((line) => (
              <path
                key={`${lineProjectKey}-${line.id}`}
                data-line=""
                d={line.d}
                fill="none"
                stroke="var(--accent)"
                strokeOpacity="0.6"
                strokeWidth="1.25"
              />
            ))}
          </svg>
        )}

        <aside className="relative z-[3] flex flex-col gap-5 lg:col-span-4 lg:h-full">
          <div
            data-skill-panel=""
            role="radiogroup"
            aria-label="Explore skills view"
            className="inline-grid w-full grid-cols-2 rounded-full border border-[var(--line)] bg-[var(--surface)] p-1"
          >
            {(["category", "project"] as const).map((mode) => {
              const active = viewMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setViewMode(mode)}
                  className="relative rounded-full px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  style={{ color: active ? "var(--button-text)" : "var(--muted)" }}
                >
                  {active && (
                    <motion.span
                      layoutId="skills-view-pill"
                      className="absolute inset-0 rounded-full bg-[var(--button)]"
                      transition={
                        reduced
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                    />
                  )}
                  <span className="relative z-10">
                    {mode === "category" ? "By category" : "By project"}
                  </span>
                </button>
              );
            })}
          </div>

          {viewMode === "category" ? (
            <div
              data-skill-panel=""
              role="radiogroup"
              aria-label="Filter skills by category"
              onKeyDown={handleCategoryKeyDown}
              className="flex gap-2 overflow-x-auto pb-1 snap-x lg:flex-col lg:overflow-visible"
            >
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`relative flex flex-none snap-start items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors lg:w-full ${
                      active
                        ? "border-[var(--accent)] bg-[var(--surface)] text-[var(--text)]"
                        : "border-[var(--line)] bg-transparent text-[var(--muted)] hover:bg-[var(--surface)]/70"
                    }`}
                  >
                    <span>{category}</span>
                    <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold tabular-nums text-[var(--text)]">
                      {categoryCounts[category] ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              data-skill-panel=""
              role="radiogroup"
              aria-label="Select project to highlight technologies"
              onKeyDown={handleProjectKeyDown}
              className="flex gap-3 overflow-x-auto pb-1 snap-x lg:flex-col lg:overflow-visible"
            >
              {projects.map((project) => {
                const active = selectedProjectSlug === project.slug;
                const count = getProjectSkillIds(project.slug).length;
                const thumbSrc = getProjectThumbnail(project.slug, project.screenshots[0]);
                return (
                  <div
                    key={project.slug}
                    ref={active ? hubRef : undefined}
                    onTransitionEnd={() => computeLines()}
                    className={`flex w-[260px] flex-none snap-start flex-col rounded-2xl border p-3 transition-colors lg:w-full ${
                      active
                        ? "border-[var(--accent)] bg-[var(--surface)] shadow-sm"
                        : "border-[var(--line)] bg-[var(--surface)]/50 hover:bg-[var(--surface)]"
                    }`}
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedProjectSlug(project.slug)}
                      className="flex w-full items-center gap-3 text-left"
                    >
                      <div className="relative h-16 w-16 flex-none overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--accent-soft)]">
                        <Image
                          src={thumbSrc}
                          alt=""
                          fill
                          sizes="64px"
                          className="object-cover object-center"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-[var(--text)]">
                          {project.title}
                        </div>
                        <div className="text-[11px] text-[var(--muted)]">{project.period}</div>
                        <div className="text-[10px] text-[var(--muted)]">
                          {project.platforms.join(" · ")}
                        </div>
                      </div>
                    </button>

                    {active && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-2.5 text-[11px]">
                        <span className="text-[var(--muted)]">
                          {project.role || `${count} tools`}
                          {project.role ? ` · ${count} tools` : ""}
                        </span>
                        <button
                          type="button"
                          onClick={handleOpenProject}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text)] hover:border-[var(--accent)]"
                        >
                          Open case
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div
            data-skill-panel=""
            className="mt-auto rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4"
          >
            <div className="text-4xl font-semibold leading-none tracking-tight text-[var(--text)]">
              <CountNumber value={skillItems.length} />
            </div>
            <p className="mt-1.5 text-xs text-[var(--muted)]">
              Technologies across web, mobile, and AI
            </p>
          </div>
        </aside>

        <div ref={gridRef} className="flex flex-col lg:col-span-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:min-h-[560px] lg:grid-cols-4 lg:content-start">
            <AnimatePresence mode="popLayout">
              {visibleItems.map((item, index) => {
                const isLit = viewMode !== "project" || litSkillIds.has(item.id);
                const isDimmed = viewMode === "project" && !isLit;
                const isProjectLit = viewMode === "project" && isLit;

                return (
                  <motion.div
                    key={item.id}
                    layout="position"
                    initial={reduced ? undefined : { opacity: 0, scale: 0.96 }}
                    animate={{ opacity: isDimmed ? 0.4 : 1, scale: 1 }}
                    exit={reduced ? undefined : { opacity: 0, scale: 0.94 }}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { duration: 0.25, delay: Math.min(index * 0.02, 0.2) }
                    }
                    onLayoutAnimationComplete={() => computeLines()}
                    className={`relative ${isProjectLit ? "z-[3]" : "z-[1]"}`}
                  >
                    <div data-skill-assemble="" className="h-full">
                      <div
                        onPointerMove={isDimmed ? undefined : handleTilePointerMove}
                        onPointerLeave={isDimmed ? undefined : handleTilePointerLeave}
                        className="h-full transition-transform duration-200"
                        style={{
                          transform: isProjectLit ? "translateY(-2px)" : undefined,
                        }}
                      >
                        <button
                          ref={(el) => {
                            tileRefs.current[item.id] = el;
                          }}
                          type="button"
                          className={`group relative flex h-full w-full flex-col items-start gap-3 rounded-2xl border bg-[var(--surface)] p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
                            isProjectLit
                              ? "border-[var(--accent)] ring-1 ring-[var(--accent)]/40"
                              : "border-[var(--line)] hover:border-[var(--accent)]/60"
                          }`}
                        >
                          {canShowConnections && isProjectLit && (
                            <span
                              aria-hidden="true"
                              className="absolute -left-[5px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-[var(--accent)]"
                            />
                          )}

                          <SkillLogoMark item={item} />

                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-[var(--text)]">
                              {item.name}
                              {isProjectLit && (
                                <span className="sr-only">
                                  , part of the {selectedProject.title} stack
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[var(--muted)]">
                              {item.category}
                            </div>
                          </div>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {learning.length > 0 && (
            <div className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Currently learning
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {learning.map((item) => (
                  <span
                    key={item.id}
                    className="rounded-full border border-[var(--line)] px-3 py-1 text-xs text-[var(--text)]"
                  >
                    {item.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
