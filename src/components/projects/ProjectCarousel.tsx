"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { AnimatePresence, LayoutGroup, motion, useInView, useReducedMotion } from "framer-motion";
import { useCallback, useRef, useState, type PointerEvent } from "react";
import type { Project } from "@/data/projects";
import { projectUi } from "@/data/project-ui";
import { Icon } from "@/components/ui/Icon";
import { PhoneFrame } from "./PhoneFrame";
import { Circuit } from "./Circuit";
import { isLandscapeScreenshot } from "@/data/projects";
import { ProjectScreenshot } from "./ProjectScreenshot";

const ProjectMotion = dynamic(() => import("./ProjectMotion"), { ssr: false });
const ProjectPreview = dynamic(() => import("./ProjectPreview"), { ssr: false });

export function ProjectCarousel({ projects }: { projects: readonly Project[] }) {
  const [index, setIndex] = useState(0);
  const [preview, setPreview] = useState(false);
  const closePreview = useCallback(() => setPreview(false), []);
  const section = useRef<HTMLDivElement>(null);
  const activeButton = useRef<HTMLButtonElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const near = useInView(section, { once: true, margin: "200px" });
  const reduced = useReducedMotion();
  const project = projects[index];
  const step = (direction: number) => setIndex(current => (current + direction + projects.length) % projects.length);
  const moveTilt = (event: PointerEvent<HTMLButtonElement>) => {
    if (reduced || event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || !tilt.current) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    tilt.current.style.setProperty("--tilt-x", `${(0.5 - y) * 16}deg`);
    tilt.current.style.setProperty("--tilt-y", `${(x - 0.5) * 16}deg`);
    tilt.current.style.setProperty("--glare-x", `${x * 100}%`);
    tilt.current.style.setProperty("--glare-y", `${y * 100}%`);
    tilt.current.classList.add("has-tilt");
  };
  const resetTilt = () => tilt.current?.classList.remove("has-tilt");
  return <LayoutGroup>
    <div ref={section} className="showcase-carousel" role="region" aria-roledescription="carousel" aria-label={projectUi.carousel} tabIndex={0}
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          step(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <Circuit />
      {near && !reduced && <ProjectMotion scope={section} />}
      <div className="phone-parallax">
        <motion.div className="phone-stage" drag={reduced ? false : "x"} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.15}
          onDragEnd={(_, info) => {
            if (Math.abs(info.offset.x) > 45 || Math.abs(info.velocity.x) > 450) step(info.offset.x < 0 ? 1 : -1);
          }}>
          {[-1, 0, 1].map(slot => {
            const itemIndex = (index + slot + projects.length) % projects.length;
            const item = projects[itemIndex];
            return <motion.div key={item.slug} className={`phone-slot ${slot === 0 ? "phone-active" : "phone-neighbor"}`}
              layoutId={`phone-${item.slug}`} initial={false}
              animate={{ x: `${slot * 72}%`, scale: slot === 0 ? 1 : 0.74, rotate: slot * 10, opacity: slot === 0 ? 1 : 0.58, filter: slot === 0 ? "blur(0px)" : "blur(1px)", zIndex: slot === 0 ? 3 : 1 }}
              transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 28 }}>
              <button ref={slot === 0 ? activeButton : undefined} className="phone-trigger"
                aria-label={`${projectUi.open}: ${item.title}${item.screenshots.length ? "" : ` · ${projectUi.screenshot}`}`}
                onClick={() => slot === 0 ? setPreview(true) : setIndex(itemIndex)}
                onPointerMove={slot === 0 ? moveTilt : undefined} onPointerLeave={resetTilt}>
                <div ref={slot === 0 ? tilt : undefined} className="phone-tilt">
                  {isLandscapeScreenshot(item.screenshots[0])
                    ? <DesktopFrame project={item} priority={itemIndex === 0 && slot === 0} />
                    : <PhoneFrame project={item} priority={itemIndex === 0 && slot === 0} />}
                  <span className="phone-glare" aria-hidden="true" />
                </div>
              </button>
            </motion.div>;
          })}
        </motion.div>
      </div>
      <div className="showcase-details">
        <div className="project-number-parallax">
          <span className="project-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        </div>
        <div className="showcase-copy" aria-live="polite">
          <h3>{project.title}</h3><p>{project.summary}</p>
        </div>
        <div className="showcase-progress" role="progressbar" aria-label={projectUi.carousel} aria-valuemin={1} aria-valuemax={projects.length} aria-valuenow={index + 1}>
          {projects.map((item, position) => <span key={item.slug} className={position === index ? "is-current" : ""} />)}
        </div>
        <div className="showcase-controls">
          <button className="showcase-control" aria-label={projectUi.previous} onClick={() => step(-1)}><span className="reverse-arrow"><Icon name="arrow" /></span></button>
          <button className="showcase-control" aria-label={projectUi.next} onClick={() => step(1)}><Icon name="arrow" /></button>
        </div>
      </div>
    </div>
    <AnimatePresence onExitComplete={() => activeButton.current?.focus()}>
      {preview && <ProjectPreview key="project-preview" projects={projects} index={index} setIndex={setIndex} close={closePreview} />}
    </AnimatePresence>
  </LayoutGroup>;
}

function DesktopFrame({ project, priority }: { project: Project; priority: boolean }) {
  return <div className="desktop-frame">
    <div className="desktop-screen">
      {project.screenshots[0] && <ProjectScreenshot src={project.screenshots[0]} title={project.title} priority={priority} />}
    </div>
    <div className="desktop-stand" aria-hidden="true" />
    <Image className="desktop-template" src="/templates/desktop-template.png" alt="" fill priority={priority} sizes="(max-width: 700px) 75vw, 420px" />
  </div>;
}
