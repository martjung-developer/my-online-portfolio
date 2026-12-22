"use client";

import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import type { Project } from "@/data/projects";

export function CarouselLoader({ projects, fallback }: { projects: readonly Project[]; fallback: ReactNode }) {
  const container = useRef<HTMLDivElement>(null);
  const [Carousel, setCarousel] = useState<ComponentType<{ projects: readonly Project[] }> | null>(null);
  useEffect(() => {
    const element = container.current;
    if (!element) return;
    let mounted = true;
    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      void import("./ProjectCarousel").then(module => {
        if (mounted) setCarousel(() => module.ProjectCarousel);
      });
    }, { rootMargin: "0px" });
    observer.observe(element);
    return () => { mounted = false; observer.disconnect(); };
  }, []);
  return <div ref={container}>{Carousel ? <Carousel projects={projects} /> : fallback}</div>;
}
