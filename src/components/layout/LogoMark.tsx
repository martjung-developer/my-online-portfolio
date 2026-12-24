"use client";

import Image from "next/image";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { site } from "@/data/site";

function subscribeMounted() {
  return () => {};
}

export function LogoMark() {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribeMounted, () => true, () => false);
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <span className="logo-mark-spin">
      <Image
        src={isDark ? site.logoDark : site.logoLight}
        alt=""
        width={430}
        height={323}
        priority
        draggable={false}
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
      />
    </span>
  );
}
