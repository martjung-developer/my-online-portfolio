import Image from "next/image";
import { isLandscapeScreenshot } from "@/data/projects";

export function ProjectScreenshot({ src, title, wide = false, priority = false }: {
  src: string;
  title: string;
  wide?: boolean;
  priority?: boolean;
}) {
  const landscape = isLandscapeScreenshot(src);
  return <div className={wide ? "project-screenshot-wide" : "project-screenshot"}>
    {landscape && !wide && <Image src={src} alt="" fill sizes="280px" className="screenshot-blur" />}
    <Image src={src} alt={title} fill priority={priority} sizes={wide ? "(max-width: 600px) 90vw, 410px" : "280px"}
      className={landscape ? "screenshot-contain" : "screenshot-cover"} />
  </div>;
}
