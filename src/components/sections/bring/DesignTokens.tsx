"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const TOKEN_NAMES = [
  { cssVar: "--bg", label: "--bg" },
  { cssVar: "--text", label: "--text" },
  { cssVar: "--accent", label: "--accent" },
  { cssVar: "--accent-soft", label: "--accent-soft" },
  { cssVar: "--surface", label: "--surface" },
] as const;

type Swatch = {
  cssVar: string;
  label: string;
  value: string;
};

function readTokens(): Swatch[] {
  if (typeof window === "undefined") {
    return TOKEN_NAMES.map((token) => ({ ...token, value: "" }));
  }
  const styles = getComputedStyle(document.documentElement);
  return TOKEN_NAMES.map((token) => ({
    ...token,
    value: styles.getPropertyValue(token.cssVar).trim() || "#000000",
  }));
}

export function DesignTokens() {
  const containerRef = useRef<HTMLDivElement>(null);
  const swatchRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [swatches, setSwatches] = useState<Swatch[]>(() =>
    TOKEN_NAMES.map((token) => ({ ...token, value: "" }))
  );
  const [copiedVar, setCopiedVar] = useState<string | null>(null);
  const [themeVersion, setThemeVersion] = useState(0);
  const reduced = useSyncExternalStore(
    (callback) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", callback);
      return () => query.removeEventListener("change", callback);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  useEffect(() => {
    const update = () => {
      setSwatches(readTokens());
      setThemeVersion((prev) => prev + 1);
    };
    const raf = window.requestAnimationFrame(() => setSwatches(readTokens()));
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  useGSAP(
    () => {
      if (reduced || themeVersion === 0) return;
      const nodes = swatchRefs.current.filter(Boolean);
      if (!nodes.length) return;
      gsap.fromTo(
        nodes,
        { y: 6, opacity: 0.5 },
        { y: 0, opacity: 1, duration: 0.3, stagger: 0.04, ease: "power2.out" }
      );
    },
    { scope: containerRef, dependencies: [themeVersion, reduced] }
  );

  const handleCopy = async (cssVar: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedVar(cssVar);
      window.setTimeout(() => {
        setCopiedVar((current) => (current === cssVar ? null : current));
      }, 1200);
    } catch {
      setCopiedVar(null);
    }
  };

  return (
    <div
      ref={containerRef}
      className="flex h-full min-h-[190px] w-full flex-col justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--accent-soft)]/50 p-3.5"
    >
      <div className="grid grid-cols-5 gap-1.5">
        {swatches.map((swatch, index) => (
          <button
            key={swatch.cssVar}
            ref={(el) => {
              swatchRefs.current[index] = el;
            }}
            type="button"
            onClick={() => handleCopy(swatch.cssVar, swatch.value)}
            className="group flex flex-col items-start rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1.5 text-left transition-transform duration-200 hover:scale-[1.06] focus-visible:scale-[1.06] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          >
            <span
              className="mb-1.5 block h-7 w-full rounded-lg border border-[var(--line)]"
              style={{ background: swatch.value || "var(--bg)" }}
            />
            <span className="w-full truncate text-[9px] font-medium text-[var(--muted)]">
              {swatch.label}
            </span>
            <span className="w-full truncate text-[9px] font-semibold text-[var(--text)]">
              {copiedVar === swatch.cssVar ? "Copied" : swatch.value}
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5">
        <div className="flex items-baseline gap-3">
          <span className="text-4xl font-semibold leading-none tracking-tight text-[var(--text)]">
            Aa
          </span>
          <div className="flex flex-col text-[11px] leading-tight text-[var(--muted)]">
            <span className="font-normal">400 Regular</span>
            <span className="font-semibold text-[var(--text)]">600 Semibold</span>
            <span className="font-bold text-[var(--text)]">700 Bold</span>
            <span className="italic text-[var(--accent)]">Italic accent</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[var(--button)] px-3 py-1 text-[10px] font-semibold text-[var(--button-text)]">
            Primary
          </span>
          <span className="rounded-full border border-[var(--line)] px-3 py-1 text-[10px] font-semibold text-[var(--text)]">
            Secondary
          </span>
        </div>
      </div>
    </div>
  );
}
