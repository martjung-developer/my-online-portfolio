"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { figmaProjects, type FigmaProject } from "@/data/figma";
import { site } from "@/data/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import FlexCarousel, { type FlexCarouselItem } from "@/components/ui/FlexCarousel";

const carouselItems: FlexCarouselItem[] = figmaProjects.map(project => ({
  src: project.images[0],
  alt: `${project.title} design preview`,
  title: project.title,
  subtitle: `${project.type} · ${project.description}`,
}));

export function FigmaDesigns() {
  const [selected, setSelected] = useState<FigmaProject | null>(null);
  const [modalImage, setModalImage] = useState(0);

  useEffect(() => {
    if (!selected) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selected]);

  const openProject = (index: number) => {
    const project = figmaProjects[index];
    if (!project) return;
    setSelected(project);
    setModalImage(0);
  };

  return (
    <section id="figma" className="section shell divided matrix-section">
      <SectionHeading {...site.sections.figma} />
      <div style={{ width: "100%", height: "560px", position: "relative" }}>
        <FlexCarousel
          items={carouselItems}
          preset="liquid"
          intro="rise"
          cardHeight={0.5}
          gap={12}
          squeeze={0.2}
          focusOnClick={false}
          captions
          fit="natural"
          radius={0}
          lensWidth={0.74}
          lensHeight={1.18}
          tilt={62}
          roundness={1}
          bend={0.34}
          reach={0.38}
          curl="twist"
          dispersion={0.45}
          liquid={0}
          followCursor={false}
          autoplay={false}
          interval={4}
          captureWheel
          onSelect={openProject}
        />
      </div>

      {selected && (
        <div
          className="figma-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelected(null)}
        >
          <div className="figma-modal" onClick={event => event.stopPropagation()}>
            <button type="button" className="figma-modal-close" aria-label="Close modal" onClick={() => setSelected(null)}>
              ×
            </button>
            <div className="figma-modal-image">
              <Image
                src={selected.images[modalImage]}
                alt={`${selected.title} screen ${modalImage + 1}`}
                fill
                sizes="(max-width: 900px) 92vw, 900px"
                style={{ objectFit: "contain" }}
              />
            </div>
            {selected.images.length > 1 && (
              <div className="figma-modal-thumbs">
                {selected.images.map((src, index) => (
                  <button
                    key={src}
                    type="button"
                    className={`figma-thumb${index === modalImage ? " is-active" : ""}`}
                    onClick={() => setModalImage(index)}
                    aria-label={`View screen ${index + 1}`}
                  >
                    <Image src={src} alt="" fill sizes="96px" style={{ objectFit: "contain" }} />
                  </button>
                ))}
              </div>
            )}
            <div className="figma-modal-info">
              <div className="figma-modal-head">
                <h3>{selected.title}</h3>
                <span className="figma-badge">{selected.type}</span>
              </div>
              <p>{selected.description}</p>
              <a className="button primary" href={selected.figmaUrl} target="_blank" rel="noopener noreferrer">
                Open in Figma ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
