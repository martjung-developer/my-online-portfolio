"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef, useSyncExternalStore } from "react";
import { TechLogo } from "@/components/ui/TechLogo";

type ArchNode = {
  id: "browser" | "nextjs" | "supabase";
  label: string;
  x: number;
  y: number;
  logo?: string;
};

type ArchEdge = {
  id: string;
  from: ArchNode["id"];
  to: ArchNode["id"];
  d: string;
};

const NODES: readonly ArchNode[] = [
  { id: "browser", label: "Browser", x: 52, y: 66 },
  { id: "nextjs", label: "Next.js", x: 180, y: 66, logo: "Next.js" },
  { id: "supabase", label: "Supabase", x: 308, y: 66, logo: "Supabase" },
];

const EDGES: readonly ArchEdge[] = [
  {
    id: "browser-nextjs",
    from: "browser",
    to: "nextjs",
    d: "M 80 66 C 106 42, 126 42, 152 66",
  },
  {
    id: "nextjs-supabase",
    from: "nextjs",
    to: "supabase",
    d: "M 208 66 C 234 90, 254 90, 280 66",
  },
];

export function ArchitectureDiagram() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef<SVGCircleElement>(null);
  const edgeRefs = useRef<(SVGPathElement | null)[]>([]);
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const reduced = useSyncExternalStore(
    (callback) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", callback);
      return () => query.removeEventListener("change", callback);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  useGSAP(
    () => {
      const root = containerRef.current;
      const pulse = pulseRef.current;
      if (!root || !pulse || reduced) return;

      const edge0 = edgeRefs.current[0];
      const edge1 = edgeRefs.current[1];
      if (!edge0 || !edge1) return;

      const len0 = edge0.getTotalLength();
      const len1 = edge1.getTotalLength();
      const progress0 = { t: 0 };
      const progress1 = { t: 0 };

      const lightNode = (id: string, lit: boolean) => {
        const node = nodeRefs.current[id];
        if (!node) return;
        gsap.to(node, {
          scale: lit ? 1.07 : 1,
          borderColor: lit ? "var(--accent)" : "var(--line)",
          duration: 0.25,
          ease: "power2.out",
        });
      };

      const placePulse = (path: SVGPathElement, length: number, t: number) => {
        const point = path.getPointAtLength(length * t);
        pulse.setAttribute("cx", String(point.x));
        pulse.setAttribute("cy", String(point.y));
      };

      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.8 });

      tl.set(pulse, { opacity: 0 })
        .call(() => lightNode("browser", true))
        .to(pulse, { opacity: 1, duration: 0.15 })
        .fromTo(
          progress0,
          { t: 0 },
          {
            t: 1,
            duration: 0.9,
            ease: "power1.inOut",
            onUpdate: () => placePulse(edge0, len0, progress0.t),
          }
        )
        .call(() => {
          lightNode("browser", false);
          lightNode("nextjs", true);
        })
        .fromTo(
          progress1,
          { t: 0 },
          {
            t: 1,
            duration: 0.9,
            ease: "power1.inOut",
            onUpdate: () => placePulse(edge1, len1, progress1.t),
          }
        )
        .call(() => {
          lightNode("nextjs", false);
          lightNode("supabase", true);
        })
        .to(pulse, { opacity: 0, duration: 0.2 })
        .to({}, { duration: 0.6 })
        .call(() => lightNode("supabase", false));

      let inView = true;
      let tabVisible = document.visibilityState === "visible";

      const updateVisibility = () => {
        if (inView && tabVisible) tl.play();
        else tl.pause();
      };

      const observer = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          updateVisibility();
        },
        { threshold: 0.1 }
      );
      observer.observe(root);

      const onVisibilityChange = () => {
        tabVisible = document.visibilityState === "visible";
        updateVisibility();
      };
      document.addEventListener("visibilitychange", onVisibilityChange);

      return () => {
        observer.disconnect();
        document.removeEventListener("visibilitychange", onVisibilityChange);
        tl.kill();
      };
    },
    { scope: containerRef, dependencies: [reduced] }
  );

  return (
    <div
      ref={containerRef}
      className="relative flex h-full min-h-[190px] w-full flex-col items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--accent-soft)]/50 p-4"
    >
      <div className="relative w-full max-w-[360px]">
        <svg viewBox="0 0 360 132" className="block h-auto w-full overflow-visible" aria-hidden="true">
          {EDGES.map((edge, index) => (
            <path
              key={edge.id}
              ref={(el) => {
                edgeRefs.current[index] = el;
              }}
              d={edge.d}
              fill="none"
              stroke="var(--line)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          ))}
          <circle
            ref={pulseRef}
            r="4.5"
            fill="var(--accent)"
            opacity={reduced ? 0 : 1}
            style={reduced ? { display: "none" } : undefined}
          />
        </svg>

        <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-[3%]">
          {NODES.map((node) => (
            <div key={node.id} className="relative flex flex-col items-center">
              {node.id === "nextjs" && (
                <div className="mb-1.5 inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--text)] shadow-sm">
                  <TechLogo name="Python" size={12} alt="Python" />
                  Python
                </div>
              )}
              <div
                ref={(el) => {
                  nodeRefs.current[node.id] = el;
                }}
                className="flex h-12 w-12 items-center justify-center rounded-xl border bg-[var(--surface)] shadow-sm"
                style={{
                  borderColor: reduced ? "var(--accent)" : "var(--line)",
                }}
              >
                {node.logo ? (
                  <TechLogo name={node.logo} size={24} alt={node.label} />
                ) : (
                  <svg
                    width="22"
                    height="18"
                    viewBox="0 0 22 18"
                    fill="none"
                    aria-hidden="true"
                  >
                    <rect
                      x="1"
                      y="1"
                      width="20"
                      height="16"
                      rx="3"
                      stroke="var(--accent)"
                      strokeWidth="1.6"
                    />
                    <line
                      x1="1"
                      y1="5.5"
                      x2="21"
                      y2="5.5"
                      stroke="var(--accent)"
                      strokeWidth="1.4"
                    />
                    <circle cx="4.5" cy="3.25" r="0.9" fill="var(--accent)" />
                    <circle cx="7.5" cy="3.25" r="0.9" fill="var(--accent)" />
                    <circle cx="10.5" cy="3.25" r="0.9" fill="var(--accent)" />
                  </svg>
                )}
              </div>
              <span className="mt-1.5 text-[10px] font-medium text-[var(--muted)]">{node.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-[10px] font-medium text-[var(--text)]">
          <TechLogo name="Docker" size={12} alt="Docker" />
          Docker
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-[10px] font-medium text-[var(--text)]">
          <TechLogo name="Nginx" size={12} alt="Nginx" />
          Nginx
        </span>
      </div>
    </div>
  );
}
