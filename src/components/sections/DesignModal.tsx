"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { DesignItem } from "@/data/figma";
import { Modal, ModalBody, ModalContent, ModalFooter } from "@/components/ui/animated-modal";
import { useSmoothScroll } from "@/components/ui/SmoothScroll";

const ROTATIONS = [-4, 3, -2, 4, -3, 2];

export function DesignModal({
  item,
  onClose,
  onPrev,
  onNext,
}: {
  item: DesignItem | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const { stop, start } = useSmoothScroll();
  const [imageIndex, setImageIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setImageIndex(0);
    setCopied(false);
  }, [item?.slug]);

  useEffect(() => {
    if (!item) return;
    stop();
    return () => start();
  }, [item, stop, start]);

  const copyColor = () => {
    if (!item?.color) return;
    navigator.clipboard?.writeText(item.color).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }).catch(() => {});
  };

  return (
    <Modal open={Boolean(item)} onOpenChange={(open) => { if (!open) onClose(); }}>
      <ModalBody>
        {item && (
          <>
            <ModalContent className="gap-5 p-6 md:p-8 pr-14 md:pr-16">
              <div className="flex flex-wrap items-center gap-3">
                {item.logo ? (
                  item.slug === "strokes" ? (
                    <Image
                      src={item.logo}
                      alt="Strokes logo"
                      width={40}
                      height={40}
                      className="h-10 w-10 shrink-0 rounded-full object-contain"
                    />
                  ) : (
                    <span
                      className="inline-block h-10 w-10 shrink-0"
                      aria-hidden="true"
                      style={{
                        backgroundColor: "var(--text)",
                        WebkitMaskImage: `url(${item.logo})`,
                        WebkitMaskSize: "contain",
                        WebkitMaskRepeat: "no-repeat",
                        WebkitMaskPosition: "center",
                        maskImage: `url(${item.logo})`,
                        maskSize: "contain",
                        maskRepeat: "no-repeat",
                        maskPosition: "center",
                      }}
                    />
                  )
                ) : null}
                <h3 className="text-2xl md:text-3xl font-semibold" style={{ color: "var(--text)" }}>
                  {item.title}
                </h3>
                <span
                  className="rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide"
                  style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--muted)" }}
                >
                  {item.category}
                </span>
                <span
                  className="rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide"
                  style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--muted)" }}
                >
                  {item.type}
                </span>
              </div>

              <p className="text-sm md:text-base leading-relaxed" style={{ color: "var(--muted)" }}>
                {item.description}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {item.tools.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-full border px-3 py-1 text-xs font-medium"
                    style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--text)" }}
                  >
                    {tool}
                  </span>
                ))}
                {item.color && (
                  <button
                    type="button"
                    onClick={copyColor}
                    className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium cursor-pointer"
                    style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--text)" }}
                    aria-label={`Copy brand color ${item.color}`}
                  >
                    <span className="h-3.5 w-3.5 rounded-full border border-black/15" style={{ backgroundColor: item.color }} />
                    <span>{copied ? "Copied" : item.color}</span>
                  </button>
                )}
              </div>

              <div
                className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border"
                style={{ borderColor: "var(--line)", background: "var(--surface)" }}
              >
                <Image
                  src={item.images[imageIndex] ?? item.images[0]}
                  alt={`${item.title} screen ${imageIndex + 1}`}
                  fill
                  sizes="(max-width: 900px) 92vw, 960px"
                  style={{ objectFit: "contain" }}
                />
              </div>

              {item.images.length > 1 && (
                <div className="flex justify-center items-center flex-wrap gap-3 py-2">
                  {item.images.map((image, idx) => (
                    <motion.button
                      key={image}
                      type="button"
                      onClick={() => setImageIndex(idx)}
                      style={{
                        rotate: ROTATIONS[idx % ROTATIONS.length],
                        borderColor: idx === imageIndex ? "var(--accent)" : "var(--line)",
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
            <ModalFooter className="flex-wrap items-center justify-between">
              <div className="flex items-center gap-2">
                {onPrev && (
                  <button
                    type="button"
                    onClick={onPrev}
                    className="px-3 py-2 rounded-full border text-sm font-medium cursor-pointer"
                    style={{ borderColor: "var(--line)", background: "var(--bg)", color: "var(--text)" }}
                  >
                    ← Prev
                  </button>
                )}
                {onNext && (
                  <button
                    type="button"
                    onClick={onNext}
                    className="px-3 py-2 rounded-full border text-sm font-medium cursor-pointer"
                    style={{ borderColor: "var(--line)", background: "var(--bg)", color: "var(--text)" }}
                  >
                    Next →
                  </button>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-full border text-sm font-medium cursor-pointer"
                  style={{ borderColor: "var(--line)", background: "var(--bg)", color: "var(--text)" }}
                >
                  Close
                </button>
                <a
                  href={item.figmaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2 rounded-full text-sm font-medium"
                  style={{ background: "var(--accent)", color: "var(--button-text)" }}
                >
                  View in Figma ↗
                </a>
              </div>
            </ModalFooter>
          </>
        )}
      </ModalBody>
    </Modal>
  );
}
