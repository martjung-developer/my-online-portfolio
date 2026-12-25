"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import Lanyard from "./Lanyard";

function subscribeMounted() {
  return () => {};
}

export function ThemedLanyard() {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribeMounted, () => true, () => false);
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <Lanyard
      frontImage={isDark ? "/images/profile/lanyard-front-dark.png" : "/images/profile/lanyard-front-light.png"}
      backImage={isDark ? "/images/profile/lanyard-back-dark.png" : "/images/profile/lanyard-back-light.png"}
      cardColor={isDark ? "#18181B" : "#FAFAFA"}
      strapColor={isDark ? "#27272A" : "#3F3F46"}
      metal="silver"
      orientation="portrait"
    />
  );
}
