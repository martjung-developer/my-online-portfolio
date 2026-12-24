"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import LetterGlitch from "./LetterGlitch";

function subscribeMounted() {
  return () => {};
}

export function SiteGlitchBackground() {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribeMounted, () => true, () => false);

  if (!mounted) return null;

  const isLight = resolvedTheme === "light";

  return (
    <LetterGlitch
      lightMode={isLight}
      baseColor={isLight ? "#18181b" : "#ffffff"}
      glitchColors={isLight ? ["#18181b", "#71717a"] : ["#ffffff", "#ececec"]}
      baseOpacity={isLight ? 0.08 : 0.12}
      glitchAmount={0.5}
      speed={0.55}
      flow={0.5}
      clickEffect="tear"
      fontSize={10}
      spacing={0.55}
      characters="01"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
}
