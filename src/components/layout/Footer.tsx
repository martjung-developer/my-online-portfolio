"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import TechText from "@/components/TechText";
import { useSmoothScroll } from "@/components/ui/SmoothScroll";
import { site } from "@/data/site";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function readThemePalette() {
  const styles = getComputedStyle(document.documentElement);
  const text = styles.getPropertyValue("--text").trim() || "#fafafa";
  const accent = styles.getPropertyValue("--muted").trim() || "#a1a1aa";
  return { text, accent };
}

export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [introActive, setIntroActive] = useState(false);
  const [palette, setPalette] = useState({ text: "#18181b", accent: "#71717a" });
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    const syncPalette = () => {
      setPalette(readThemePalette());
    };
    syncPalette();
    const observer = new MutationObserver(syncPalette);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });
    return () => observer.disconnect();
  }, []);

  useGSAP(
    () => {
      const footer = footerRef.current;
      const stage = stageRef.current;
      if (!footer || !stage) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: footer,
              start: "top bottom",
              end: "bottom bottom",
              scrub: true,
            },
          });

          timeline.fromTo(
            stage,
            {
              yPercent: -65,
              scale: 0.97,
              opacity: 0.35,
              rotateX: 4,
              transformPerspective: 1200,
              transformOrigin: "50% 0%",
            },
            {
              yPercent: 0,
              scale: 1,
              opacity: 1,
              rotateX: 0,
              ease: "none",
            },
            0
          );

          timeline.fromTo(
            ".footer-col, .footer-utility",
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              stagger: 0.08,
              ease: "power2.out",
              duration: 0.5,
            },
            0.35
          );

          const introTrigger = ScrollTrigger.create({
            trigger: footer,
            start: "top 72%",
            onEnter: () => setIntroActive(true),
          });

          const introResetTrigger = ScrollTrigger.create({
            trigger: footer,
            start: "top bottom",
            onLeaveBack: () => setIntroActive(false),
          });

          return () => {
            introTrigger.kill();
            introResetTrigger.kill();
            gsap.set(stage, { clearProps: "transform,opacity" });
            gsap.set(".footer-col, .footer-utility", { clearProps: "transform,opacity" });
          };
        }
      );

      mm.add(
        "(max-width: 767px), (prefers-reduced-motion: reduce)",
        () => {
          const introTrigger = ScrollTrigger.create({
            trigger: footer,
            start: "top 95%",
            once: true,
            onEnter: () => setIntroActive(true),
          });
          return () => introTrigger.kill();
        }
      );

      return () => mm.revert();
    },
    { scope: footerRef }
  );

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    scrollTo(href);
  };

  const handleBackToTop = () => {
    scrollTo(0);
  };

  const handleQuickView = () => {
    scrollTo("#work");
  };

  return (
    <footer ref={footerRef} className="footer matrix-section">
      <div ref={stageRef} className="footer-stage">
        <div className="shell">
          <div className="footer-top">
            <div className="footer-columns">
              <div className="footer-col">
                <p className="footer-heading">Navigate</p>
                <nav aria-label="Footer navigation" className="footer-list">
                  {site.nav.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      className="footer-link"
                      onClick={(event) => handleNavClick(event, item.href)}
                    >
                      {item.label}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="footer-col">
                <p className="footer-heading">Elsewhere</p>
                <div className="footer-list">
                  <a
                    href={site.github}
                    target="_blank"
                    rel="noreferrer"
                    className="footer-link"
                  >
                    {site.ui.github}
                  </a>
                  {site.linkedin ? (
                    <a
                      href={site.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="footer-link"
                    >
                      {site.ui.linkedin}
                    </a>
                  ) : (
                    <span className="footer-link footer-link-muted" aria-disabled="true">
                      {site.ui.linkedin}
                    </span>
                  )}
                  <a href={`mailto:${site.email}`} className="footer-link">
                    {site.ui.email}
                  </a>
                  <button
                    type="button"
                    className="footer-link footer-action"
                    onClick={handleQuickView}
                  >
                    Quick view
                  </button>
                </div>
              </div>
            </div>

            <div className="footer-utility">
              <button
                type="button"
                className="footer-backtop"
                onClick={handleBackToTop}
                aria-label={`${site.ui.backTop}`}
              >
                {site.ui.backTop} ↑
              </button>
            </div>
          </div>

          <div className="footer-wordmark-wrap" aria-label={site.name}>
            <span className="sr-only">{site.name}</span>
            <TechText
              text={site.name}
              fontFamily=""
              fontSize={220}
              fontWeight={700}
              letterSpacing={-0.04}
              color={palette.text}
              accentColor={palette.accent}
              lineStyle="dashed"
              dashLength={4}
              dashGap={2}
              strokeWidth={1.5}
              reveal="letter"
              specks={15}
              selection={true}
              labels={true}
              draggable={true}
              bounce={0.4}
              clickKick={true}
              guides={false}
              sweep={true}
              speed={0.6}
              intro={introActive ? "metrics" : "none"}
              introDuration={2}
              className="footer-techtext"
            />
          </div>

          <div className="footer-colophon">
            <span>© 2026 {site.name}</span>
            <span>Built with Next.js and Tailwind CSS</span>
            <span>Bacolod, PH</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
