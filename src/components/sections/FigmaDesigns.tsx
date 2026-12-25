"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "motion/react";
import { figmaProjects, type FigmaProject } from "@/data/figma";
import { site } from "@/data/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import FlexCarousel, { type FlexCarouselItem } from "@/components/ui/FlexCarousel";
import GlareHover from "@/components/ui/GlareHover";
import { Modal, ModalBody, ModalContent, ModalFooter } from "@/components/ui/animated-modal";

const ROTATIONS = [-6, 4, -3, 5, -5];

const carouselItems: FlexCarouselItem[] = figmaProjects.map(project => ({
  src: project.images[0],
  alt: `${project.title} design preview`,
  title: project.title,
  subtitle: `${project.type} · ${project.description}`,
}));

export function FigmaDesigns() {
  const [selected, setSelected] = useState<FigmaProject | null>(null);
  const [modalImage, setModalImage] = useState(0);

  const openProject = (index: number) => {
    const project = figmaProjects[index];
    if (!project) return;
    setSelected(project);
    setModalImage(0);
  };

  return (
    <section
      id="figma"
      className="divided matrix-section relative w-screen left-1/2 -translate-x-1/2 min-h-[100svh] flex flex-col justify-start"
      style={{ paddingTop: "calc(var(--nav-h) + 56px)", paddingBottom: "40px" }}
    >
      <div className="shell">
        <SectionHeading {...site.sections.figma} />
      </div>

      <div className="relative w-full h-[68svh] min-h-[420px] max-h-[680px]">
        <FlexCarousel
          items={carouselItems}
          preset="liquid"
          intro="rise"
          cardHeight={0.58}
          gap={14}
          squeeze={0.2}
          focusOnClick={false}
          captions
          fit="natural"
          radius={14}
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
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <GlareHover
            variant="streak"
            mode="loop"
            interval={4}
            glareOpacity={0.22}
            glareColor="#ffffff"
            borderRadius="14px"
            width="min(52vw, 620px)"
            height="58%"
          />
        </div>
      </div>

      <Modal open={Boolean(selected)} onOpenChange={open => { if (!open) setSelected(null); }}>
        <ModalBody>
          {selected && (
            <>
              <ModalContent className="gap-5 p-6 md:p-8 pr-14 md:pr-16">
                <div className="flex flex-wrap items-center gap-3 pr-10">
                  <h3 className="text-2xl md:text-3xl font-semibold" style={{ color: "var(--text)" }}>
                    {selected.title}
                  </h3>
                  <span
                    className="rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide"
                    style={{
                      borderColor: "var(--line)",
                      background: "var(--surface)",
                      color: "var(--muted)",
                    }}
                  >
                    {selected.type}
                  </span>
                </div>

                <p className="text-sm md:text-base" style={{ color: "var(--muted)" }}>
                  {selected.description}
                </p>

                <div
                  className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border"
                  style={{
                    borderColor: "var(--line)",
                    background: "var(--surface)",
                  }}
                >
                  <Image
                    src={selected.images[modalImage]}
                    alt={`${selected.title} screen ${modalImage + 1}`}
                    fill
                    sizes="(max-width: 900px) 92vw, 960px"
                    style={{ objectFit: "contain" }}
                  />
                </div>

                {selected.images.length > 1 && (
                  <div className="flex justify-center items-center flex-wrap gap-3 py-2">
                    {selected.images.map((image, idx) => (
                      <motion.button
                        key={image}
                        type="button"
                        onClick={() => setModalImage(idx)}
                        style={{
                          rotate: ROTATIONS[idx % ROTATIONS.length],
                          borderColor: idx === modalImage ? "var(--accent)" : "var(--line)",
                          background: "var(--surface)",
                        }}
                        whileHover={{ scale: 1.08, rotate: 0, zIndex: 20 }}
                        whileTap={{ scale: 1.04, rotate: 0 }}
                        className="relative h-16 w-24 md:h-20 md:w-28 rounded-xl p-1 border-2 overflow-hidden shrink-0 cursor-pointer"
                        aria-label={`View screen ${idx + 1}`}
                      >
                        <Image src={image} alt="" fill sizes="120px" className="object-contain rounded-lg" />
                      </motion.button>
                    ))}
                  </div>
                )}
              </ModalContent>
              <ModalFooter>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-full border text-sm font-medium cursor-pointer"
                  style={{
                    borderColor: "var(--line)",
                    background: "var(--bg)",
                    color: "var(--text)",
                  }}
                >
                  Close
                </button>
                <a
                  href={selected.figmaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2 rounded-full text-sm font-medium"
                  style={{
                    background: "var(--accent)",
                    color: "var(--button-text)",
                  }}
                >
                  Open in Figma ↗
                </a>
              </ModalFooter>
            </>
          )}
        </ModalBody>
      </Modal>
    </section>
  );
}
