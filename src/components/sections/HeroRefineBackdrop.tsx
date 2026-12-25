"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import RefineFrame from "@/components/RefineFrame";

const LIGHT_GRADIENT =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="640" viewBox="0 0 512 640"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#e4e4e7"/></linearGradient></defs><rect width="512" height="640" fill="url(#g)"/></svg>`
  );

const DARK_GRADIENT =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="640" viewBox="0 0 512 640"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#27272a"/><stop offset="100%" stop-color="#0a0a0a"/></linearGradient></defs><rect width="512" height="640" fill="url(#g)"/></svg>`
  );

function subscribeMounted() {
  return () => {};
}

export function HeroRefineBackdrop() {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribeMounted, () => true, () => false);
  const isDark = mounted && resolvedTheme === "dark";

  if (!mounted) return null;

  return (
    <div className="hero-refine-backdrop" aria-hidden="true">
      <RefineFrame
        status="generating"
        showStatus={false}
        hideAfter={0}
        width={2000}
        background={isDark ? "#0a0a0a" : "#fafafa"}
        className="absolute! inset-0 h-full! w-full!"
      >
        <img
          src={isDark ? DARK_GRADIENT : LIGHT_GRADIENT}
          alt=""
          draggable={false}
          className="h-full w-full object-cover"
        />
      </RefineFrame>
      {!isDark && <span className="hero-refine-veil" aria-hidden="true" />}
    </div>
  );
}
