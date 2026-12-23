"use client";

import { motion, useReducedMotion } from "framer-motion";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type Dispatch, type SetStateAction } from "react";
import { isLandscapeScreenshot, type Project } from "@/data/projects";
import { projectUi } from "@/data/project-ui";
import { TechLogo } from "@/components/ui/TechLogo";
import { Icon } from "@/components/ui/Icon";
import { PhoneFrame } from "./PhoneFrame";
import { ProjectScreenshot } from "./ProjectScreenshot";

function subscribeToMotionPreference(onChange: () => void) {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

function getMotionPreference() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getServerMotionPreference() {
  return true;
}

function DemoVideo({ src, poster, title, onError }: {
  src: string;
  poster?: string;
  title: string;
  onError: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    void video.play().catch(() => {});
    return () => video.pause();
  }, []);
  return <video ref={videoRef} className="phone-demo-video" src={src} poster={poster}
    aria-label={`${title} · ${projectUi.demo}`} muted loop playsInline preload="none" autoPlay onError={onError} />;
}

export default function ProjectPreview({ projects, index, setIndex, close }: {
  projects: readonly Project[];
  index: number;
  setIndex: Dispatch<SetStateAction<number>>;
  close: () => void;
}) {
  const project = projects[index];
  const reduced = useReducedMotion();
  const reduceVideoMotion = useSyncExternalStore(subscribeToMotionPreference, getMotionPreference, getServerMotionPreference);
  const [tab, setTab] = useState<"screens" | "demo">("screens");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [demoFailed, setDemoFailed] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const closeModal = useCallback(() => {
    panel.current?.querySelector("video")?.pause();
    setTab("screens");
    close();
  }, [close]);
  const [screenIndex, setScreenIndex] = useState(0);
  const closeButton = useRef<HTMLButtonElement>(null);
  const swipeStart = useRef<number | null>(null);
  const step = (direction: number) => {
    setIndex(current => (current + direction + projects.length) % projects.length);
    setScreenIndex(0);
    setTab("screens");
    setDemoFailed(false);
  };
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeModal();
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        setIndex(current => (current + (event.key === "ArrowLeft" ? -1 : 1) + projects.length) % projects.length);
        setScreenIndex(0);
        setTab("screens");
        setDemoFailed(false);
      }
      if (event.key === "Tab" && panel.current) {
        const elements = Array.from(panel.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], [tabindex='0']"));
        const first = elements[0];
        const last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [closeModal, projects.length, setIndex]);
  const transition = { duration: reduced ? 0 : 0.25 };
  const currentScreenshot = project.screenshots[screenIndex];
  const wideScreenshot = tab === "screens" && isLandscapeScreenshot(currentScreenshot) && device === "desktop";
  return createPortal(
    <motion.div className="preview-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transition}
      onMouseDown={event => { if (event.target === event.currentTarget) closeModal(); }}>
      <motion.div ref={panel} className="preview-panel" role="dialog" aria-modal="true" aria-labelledby="preview-title"
        initial={reduced ? false : { y: 24 }} animate={{ y: 0 }} exit={reduced ? { y: 0 } : { y: 24 }} transition={transition}>
        <div className="preview-close-wrap"><button ref={closeButton} className="preview-close" onClick={closeModal} aria-label={projectUi.close}><Icon name="close" /></button></div>
        <div className="preview-grid">
          <div className="preview-visual">
            <div className="preview-tabs" role="group" aria-label={projectUi.preview}>
              {isLandscapeScreenshot(currentScreenshot) && <>
                <button aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>Desktop</button>
                <button aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}>Mobile</button>
              </>}
              <button aria-pressed={tab === "screens"} onClick={() => setTab("screens")}>{projectUi.screens}</button>
              {project.demoUrl && <button aria-pressed={tab === "demo"} onClick={() => { setDemoFailed(false); setTab("demo"); }}>{projectUi.demo}</button>}
            </div>
            <motion.div className={wideScreenshot ? "preview-landscape" : "preview-phone"} layoutId={wideScreenshot ? undefined : `phone-${project.slug}`}
              onPointerDown={event => { swipeStart.current = event.clientX; }}
              onPointerUp={event => {
                if (swipeStart.current !== null && tab === "screens" && project.screenshots.length > 1) {
                  const distance = event.clientX - swipeStart.current;
                  if (Math.abs(distance) > 40) setScreenIndex(current => (current + (distance < 0 ? 1 : -1) + project.screenshots.length) % project.screenshots.length);
                }
                swipeStart.current = null;
              }}>
              {wideScreenshot && currentScreenshot
                ? <ProjectScreenshot src={currentScreenshot} title={project.title} wide />
                : <PhoneFrame project={project} screenIndex={tab === "demo" ? 0 : screenIndex}>
                {tab === "demo" && project.demoUrl && !reduceVideoMotion && !demoFailed
                  ? <DemoVideo src={project.demoUrl} poster={project.screenshots[0]} title={project.title} onError={() => setDemoFailed(true)} />
                  : undefined}
              </PhoneFrame>}
            </motion.div>
            {tab === "demo" && demoFailed && <p className="preview-live-note" role="status">{projectUi.demoUnavailable}</p>}
            {tab === "screens" && project.screenshots.length > 1 && <div className="preview-gallery-controls">
              <button onClick={() => setScreenIndex(current => (current - 1 + project.screenshots.length) % project.screenshots.length)}>{projectUi.screenshotPrevious}</button>
              <button onClick={() => setScreenIndex(current => (current + 1) % project.screenshots.length)}>{projectUi.screenshotNext}</button>
            </div>}
          </div>
          <div className="preview-copy">
            <h2 id="preview-title">{project.title}</h2>
            {project.role && <p><strong>{projectUi.role}</strong> · {project.role}</p>}
            <p><strong>{projectUi.period}</strong> · {project.period}</p>
            <div className="preview-badges">{project.platforms.map(platform => <span key={platform}>{platform}</span>)}</div>
            <p className="preview-description">{project.description}</p>
            <h3>{projectUi.features}</h3>
            {project.features.length ? <ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul> : <p>{projectUi.noFeatures}</p>}
            <h3>{projectUi.stack}</h3>
            <div className="preview-stack">{project.stack.map((name, position) => {
              return <motion.div key={name} initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.2, delay: reduced ? 0 : position * 0.025 }}>
                <TechLogo name={name} size={24} />
                <span>{name}</span>
              </motion.div>;
            })}</div>
            <div className="preview-links">
              {project.liveUrl ? <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">{projectUi.live}<Icon name="arrow" /></a> : <button disabled>{projectUi.liveSoon}</button>}
              {project.repoUrl ? <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">{projectUi.github}<Icon name="arrow" /></a> : <button disabled>{projectUi.github}</button>}
            </div>
            <div className="preview-navigation">
              <button onClick={() => step(-1)}>{projectUi.previous}</button>
              <button onClick={() => step(1)}>{projectUi.next}</button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>, document.body
  );
}
