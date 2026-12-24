"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const BASE = "/images/logos/3d-icons";
const RINGS = [
  { tilt: -14, direction: 1, icons: ["react", "ts", "js", "html", "css"] },
  { tilt: 14, direction: -1, icons: ["python", "flutter", "docker", "github", "code"] },
];
const LAP = 24000;
const RADIUS_X = 0.68;
const RADIUS_Y = 0.14;

function point(t: number, tilt: number, width: number, height: number) {
  const angle = (tilt * Math.PI) / 180;
  const x = width * RADIUS_X * Math.cos(t);
  const y = height * RADIUS_Y * Math.sin(t);
  return {
    x: width / 2 + x * Math.cos(angle) - y * Math.sin(angle),
    y: height / 2 + x * Math.sin(angle) + y * Math.cos(angle),
  };
}

function arc(start: number, tilt: number, width: number, height: number) {
  return Array.from({ length: 61 }, (_, i) => {
    const { x, y } = point(start + (Math.PI * i) / 60, tilt, width, height);
    return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
}

export default function OrbitRings() {
  const root = useRef<HTMLDivElement>(null);
  const backs = useRef<(SVGPathElement | null)[]>([]);
  const fronts = useRef<(SVGPathElement | null)[]>([]);
  const icons = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let elapsed = 0;
    let last = 0;
    let visible = true;

    const place = () => {
      if (!width || !height) return;
      let index = 0;
      RINGS.forEach((ring) => {
        ring.icons.forEach((_, i) => {
          const node = icons.current[index++];
          if (!node) return;
          const t =
            (i / ring.icons.length) * Math.PI * 2 +
            ring.direction * (elapsed / LAP) * Math.PI * 2;
          const { x, y } = point(t, ring.tilt, width, height);
          const depth = Math.sin(t);
          node.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${0.9 + depth * 0.1})`;
          node.style.zIndex = depth >= 0 ? "20" : "5";
          node.style.opacity = depth >= 0 ? "1" : "0.7";
        });
      });
    };

    const tick = (now: number) => {
      if (last) elapsed += now - last;
      last = now;
      place();
      frame = requestAnimationFrame(tick);
    };

    const run = () => {
      cancelAnimationFrame(frame);
      last = 0;
      place();
      if (visible && !still.matches) frame = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(() => {
      width = element.offsetWidth;
      height = element.offsetHeight;
      RINGS.forEach((ring, i) => {
        backs.current[i]?.setAttribute("d", arc(Math.PI, ring.tilt, width, height));
        fronts.current[i]?.setAttribute("d", arc(0, ring.tilt, width, height));
      });
      place();
    });
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });

    resize.observe(element);
    view.observe(element);
    still.addEventListener("change", run);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      still.removeEventListener("change", run);
    };
  }, []);

  const lines = (paths: typeof backs, layer: string) => (
    <svg
      className={`absolute inset-0 h-full w-full overflow-visible ${layer}`}
      fill="none"
      stroke="currentColor"
      strokeOpacity={0.22}
    >
      {RINGS.map((ring, i) => (
        <path
          key={ring.tilt}
          ref={(node) => {
            paths.current[i] = node;
          }}
        />
      ))}
    </svg>
  );

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0">
      {lines(backs, "z-0")}
      {lines(fronts, "z-[15]")}
      {RINGS.flatMap((ring) => ring.icons).map((name, i) => (
        <div
          key={name}
          ref={(node) => {
            icons.current[i] = node;
          }}
          className="absolute left-0 top-0 w-11 opacity-0 lg:w-12"
        >
          <Image
            src={`${BASE}/${name}.png`}
            alt=""
            width={48}
            height={48}
            className="h-auto w-full object-contain"
          />
        </div>
      ))}
    </div>
  );
}
