"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { lookbook } from "@/data/lookbook";
import { site } from "@/data/site";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Lookbook() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  return <section id="lookbook" className="section shell divided matrix-section">
    <SectionHeading {...site.sections.lookbook} />
    <p className="section-intro">{site.ui.photoNote}</p>
    <div className="lookbook-grid">
      {lookbook.map((photo, index) => <div key={photo.src} className={`lookbook-photo photo-${index}`}>
        <button onClick={() => { setSelected(index); dialog.current?.showModal(); }} aria-label={`${site.ui.photoOpen}: ${photo.caption}`}>
          <div className="photo-frame"><Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 700px) 45vw, 300px" /></div>
          <span className="photo-caption">{photo.caption}<Icon name="expand" size={15} /></span>
        </button>
      </div>)}
    </div>
    <dialog ref={dialog} className="lightbox" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <button className="lightbox-close" aria-label={site.ui.photoClose} onClick={() => dialog.current?.close()}><Icon name="close" /></button>
      <Image src={lookbook[selected].src} alt={lookbook[selected].alt} width={405} height={600} />
      <p>{lookbook[selected].caption}</p>
    </dialog>
  </section>;
}
