"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { galleryPhotos } from "@/data/gallery";
import { site } from "@/data/site";
import GalleryFlyThrough from "@/components/sections/GalleryFlyThrough";
import { Icon } from "@/components/ui/Icon";
import { useSmoothScroll } from "@/components/ui/SmoothScroll";

export function Gallery() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { stop, start } = useSmoothScroll();
  const [selected, setSelected] = useState(0);

  const flyThroughPhotos = useMemo(
    () => galleryPhotos.map((photo) => ({ src: photo.src, alt: photo.alt })),
    []
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      start();
    };

    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [start]);

  const openLightbox = useCallback(
    (index: number) => {
      setSelected(index);
      stop();
      dialogRef.current?.showModal();
    },
    [stop]
  );

  const activePhoto = galleryPhotos[selected] ?? galleryPhotos[0];
  const caption = [activePhoto.event, activePhoto.role, activePhoto.year]
    .filter(Boolean)
    .join(" · ");

  return (
    <section
      id="gallery"
      className="matrix-section relative z-10 w-full"
      style={{ scrollMarginTop: "calc(var(--nav-h, 88px) + 16px)" }}
    >
      <GalleryFlyThrough photos={flyThroughPhotos} onSelect={openLightbox} />

      <dialog
        ref={dialogRef}
        className="lightbox"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <button
          className="lightbox-close"
          aria-label={site.ui.photoClose}
          onClick={() => dialogRef.current?.close()}
        >
          <Icon name="close" />
        </button>
        <Image
          src={activePhoto.src}
          alt={activePhoto.alt}
          width={960}
          height={720}
        />
        {caption && <p>{caption}</p>}
      </dialog>
    </section>
  );
}
