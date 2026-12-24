"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { projects } from "@/data/projects";
import { getActiveHeroPhoto, subscribeToActiveHeroPhoto } from "@/lib/active-hero-photo";
import { phoneMotion } from "@/lib/phone-motion";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const PersistentPhoneCanvas = dynamic(() => import("./PersistentPhoneCanvas"), { ssr: false });

function subscribeToDesktop(callback: () => void) {
  const preference = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
  preference.addEventListener("change", callback);
  return () => preference.removeEventListener("change", callback);
}

function desktopMotionEnabled() {
  return window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches;
}

function serverMotionEnabled() {
  return false;
}

export function ProjectScrollSequence() {
  const root = useRef<HTMLElement>(null);
  const activePhoto = useSyncExternalStore(subscribeToActiveHeroPhoto, getActiveHeroPhoto, getActiveHeroPhoto);
  const enabled = useSyncExternalStore(subscribeToDesktop, desktopMotionEnabled, serverMotionEnabled);
  const [loadPhone, setLoadPhone] = useState(false);
  const [phoneReady, setPhoneReady] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [activeProject, setActiveProject] = useState(-1);
  const [sequenceActive, setSequenceActive] = useState(false);
  const ready = enabled && loadPhone && phoneReady && !webglUnavailable;
  const onPhoneReady = useCallback(() => {
    setWebglUnavailable(false);
    setPhoneReady(true);
  }, []);
  const onPhoneUnavailable = useCallback(() => setWebglUnavailable(true), []);

  useEffect(() => {
    if (!enabled) return;
    const hero = document.querySelector<HTMLElement>(".hero");
    if (!hero) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setLoadPhone(true);
        observer.disconnect();
      }
    }, { rootMargin: "100% 0px" });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [enabled]);

  useGSAP(() => {
    if (!ready) return;
    const sequence = root.current;
    const hero = document.querySelector<HTMLElement>(".hero");
    const heroCard = hero?.querySelector<HTMLElement>(".portrait-frame");
    const heroCopy = hero?.querySelector<HTMLElement>(".hero-copy");
    const heroCode = hero?.querySelector<HTMLElement>(".hero-code-card");
    const orbitElements = hero?.querySelectorAll<HTMLElement>(".orbit-layer, .orbit-icon");
    if (!sequence || !hero || !heroCard || !heroCopy || !heroCode || !orbitElements) return;

    const setPhoneToHeroCard = () => {
      const bounds = heroCard.getBoundingClientRect();
      phoneMotion.x = bounds.left + bounds.width / 2;
      phoneMotion.y = bounds.top + bounds.height / 2;
      phoneMotion.width = bounds.width;
      phoneMotion.height = bounds.height;
      phoneMotion.opacity = 0;
      phoneMotion.rotationX = 0;
      phoneMotion.rotationY = 0;
      phoneMotion.rotationZ = 0;
      phoneMotion.screenIndex = -1;
      phoneMotion.invalidate?.();
    };

    const lenis = new Lenis({ autoRaf: false, smoothWheel: true });
    const ticker = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);

    const centerX = () => window.innerWidth / 2;
    const availableHeight = () => Math.max(300, window.innerHeight - (document.querySelector<HTMLElement>(".nav-wrap")?.getBoundingClientRect().bottom ?? 82) - 52);
    const phoneCenterY = () => Math.min(window.innerHeight * 0.51, (document.querySelector<HTMLElement>(".nav-wrap")?.getBoundingClientRect().bottom ?? 82) + availableHeight() / 2 + 16);
    const portraitWidth = () => Math.min(310, window.innerWidth * 0.23);
    const portraitHeight = () => Math.min(590, availableHeight() * 0.9, portraitWidth() * 2);
    const landscapeWidth = () => Math.min(620, window.innerWidth * 0.46, availableHeight() * 1.65);
    const landscapeHeight = () => Math.min(350, availableHeight() * 0.56, landscapeWidth() * 0.57);

    setPhoneToHeroCard();
    const timeline = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        endTrigger: sequence,
        end: "bottom top",
        scrub: 0.85,
        invalidateOnRefresh: true,
        snap: { snapTo: [0, 0.23, 0.42, 0.61, 0.8, 1], duration: { min: 0.15, max: 0.42 }, delay: 0.08, ease: "power1.inOut" },
        onRefresh: self => {
          if (self.progress < 0.01) setPhoneToHeroCard();
        },
        onLeave: () => {
          phoneMotion.opacity = 0;
          phoneMotion.invalidate?.();
          setActiveProject(-1);
          setSequenceActive(false);
        },
        onEnter: () => setSequenceActive(true),
        onEnterBack: () => {
          setSequenceActive(true);
          phoneMotion.invalidate?.();
        },
        onLeaveBack: () => setSequenceActive(false),
      },
    });

    timeline.to(heroCopy, { autoAlpha: 0, y: -42, duration: 0.72 }, 0.08);
    timeline.to(heroCode, { autoAlpha: 0, y: -25, duration: 0.48 }, 0.12);
    timeline.to(orbitElements, { autoAlpha: 0, duration: 0.5 }, 0.1);
    timeline.to(phoneMotion, { opacity: 1, duration: 0.42 }, 0.2);
    timeline.to(heroCard, { autoAlpha: 0, duration: 0.42 }, 0.2);
    timeline.to(phoneMotion, {
      x: centerX,
      y: phoneCenterY,
      width: portraitWidth,
      height: portraitHeight,
      rotationX: -0.025,
      rotationY: 0.12,
      duration: 0.78,
    }, 0.62);
    timeline.to(phoneMotion, {
      width: () => Math.min(320, window.innerWidth * 0.25),
      height: () => Math.min(640, availableHeight() * 0.95),
      rotationX: 0,
      rotationY: 0.18,
      duration: 0.5,
    }, 1.4);
    timeline.to(phoneMotion, { x: centerX, rotationZ: -Math.PI / 2, width: landscapeWidth, height: landscapeHeight, y: () => phoneCenterY() * 0.72, duration: 0.56 }, 2.05);
    timeline.to(phoneMotion, { x: () => window.innerWidth * 0.67, rotationZ: 0, width: portraitWidth, height: portraitHeight, y: phoneCenterY, duration: 0.56 }, 2.95);
    timeline.to(phoneMotion, { x: centerX, rotationZ: -Math.PI / 2, width: landscapeWidth, height: landscapeHeight, y: () => phoneCenterY() * 0.72, duration: 0.56 }, 3.85);
    timeline.to(phoneMotion, { y: () => window.innerHeight + 420, opacity: 0, rotationY: 0.35, duration: 0.7 }, 4.75);
    timeline.eventCallback("onStart", () => window.dispatchEvent(new Event("hero-phone-morph-start")));
    timeline.eventCallback("onReverseComplete", () => window.dispatchEvent(new Event("hero-phone-morph-end")));
    timeline.eventCallback("onUpdate", () => {
      const time = timeline.time();
      setSequenceActive(time > 0.2 && time < 5.45);
      const projectIndex = time >= 3.85 ? 2 : time >= 2.95 ? 1 : time >= 2.05 ? 0 : -1;
      phoneMotion.screenIndex = projectIndex;
      setActiveProject(projectIndex);
      phoneMotion.invalidate?.();
    });

    return () => {
      timeline.scrollTrigger?.kill();
      timeline.kill();
      gsap.ticker.remove(ticker);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      gsap.ticker.lagSmoothing(500, 33);
      window.dispatchEvent(new Event("hero-phone-morph-end"));
    };
  }, { scope: root, dependencies: [ready], revertOnUpdate: true });

  return (
    <>
      {enabled && loadPhone && <div className={`project-phone-layer${sequenceActive ? " is-active" : ""}`}><PersistentPhoneCanvas photo={activePhoto} onReady={onPhoneReady} onUnavailable={onPhoneUnavailable} /></div>}
      <section id="work" ref={root} className={`project-phase-section${!enabled || webglUnavailable ? " is-flat" : ""}`} aria-label="Projects">
        <div className={`project-phase-stages${sequenceActive && activeProject >= 0 ? " is-active" : ""}`}>
          {projects.map((project, index) => (
            <article className={`project-sequence-copy ${activeProject === index ? "is-active" : ""} ${index === 1 ? "is-portrait" : "is-landscape"}`} key={project.slug}>
              <span className="project-sequence-number">0{index + 1}</span>
              <h2>{project.title}</h2>
              <p className="project-sequence-summary">{project.description}</p>
              <p><strong>How I built it</strong><br />{project.buildDescription}</p>
              <p><strong>My role</strong><br />{project.role || "Not specified in the available CV or repository."}</p>
              <div className="project-showcase-stack">{project.stack.map(item => <span key={item}>{item}</span>)}</div>
              <div className="project-showcase-links"><a href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live demo ↗</a><a href={project.repoUrl} target="_blank" rel="noopener noreferrer">GitHub ↗</a></div>
            </article>
          ))}
        </div>
        <div className="project-phase-stack shell">
          {projects.map((project, index) => (
            <article className="project-phase-card" key={project.slug}>
              <div className="project-phase-gallery">
                {project.screenshots.map((screenshot, imageIndex) => <div className={`project-phase-image${index !== 1 ? " is-wide" : ""}`} key={screenshot}>
                  <Image src={screenshot} alt={`${project.title} screenshot ${imageIndex + 1}`} fill sizes="(max-width: 700px) 90vw, 600px" priority={index === 0 && imageIndex === 0} />
                </div>)}
              </div>
              <div>
                <span className="eyebrow">{project.role || project.platforms.join(" · ")}</span>
                <h2>{project.title}</h2>
                <p>{project.description}</p>
                <p><strong>How I built it</strong><br />{project.buildDescription}</p>
                <p><strong>My role</strong><br />{project.role || "Not specified in the available CV or repository."}</p>
                <div className="project-showcase-stack">{project.stack.map(item => <span key={item}>{item}</span>)}</div>
                <div className="project-showcase-links"><a href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live demo ↗</a><a href={project.repoUrl} target="_blank" rel="noopener noreferrer">GitHub ↗</a></div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
