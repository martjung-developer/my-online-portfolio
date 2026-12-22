import Image from "next/image";
import { projects } from "@/data/projects";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { CarouselLoader } from "@/components/projects/CarouselLoader";
import { PhoneFrame } from "@/components/projects/PhoneFrame";
import { Circuit } from "@/components/projects/Circuit";
import { site } from "@/data/site";
import { marquee } from "@/data/skills";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Marquee() {
  return <div className="marquee-band" aria-label={site.ui.stack}>
    <div className="marquee-track">
      {[0, 1].map(copy => <div className="marquee-group" key={copy} aria-hidden={copy === 1}>
        {marquee.map(item => <span className="stack-item" key={item.name}><span className="stack-symbol"><Image
          className={item.name === "Vercel" ? "stack-logo stack-logo-vercel" : "stack-logo"}
          src={`/images/logos/tech-stack/${item.image}`}
          alt=""
          width={24}
          height={24}
        /></span>{item.name}</span>)}
      </div>)}
    </div>
  </div>;
}

export function Projects() {
  const availableProjects = projects.map(project => ({
    ...project,
    demoUrl: existsSync(join(process.cwd(), "public", "videos", "projects", `${project.slug}.mp4`))
      ? `/videos/projects/${project.slug}.mp4`
      : undefined,
    screenshots: [1, 2, 3]
      .map(number => `/images/projects/${project.slug}-${number}.png`)
      .filter(path => existsSync(join(process.cwd(), "public", path))),
  }));
  return <section id="work" className="project-showcase">
    <div className="shell showcase-inner">
      <SectionHeading {...site.sections.work} />
      <CarouselLoader projects={availableProjects} fallback={
        <div className="showcase-carousel">
          <Circuit />
          <div className="phone-parallax"><div className="phone-stage">
            <div className="phone-slot"><PhoneFrame project={availableProjects[0]} priority /></div>
          </div></div>
          <div className="showcase-details">
            <span className="project-number" aria-hidden="true">01</span>
            <div className="showcase-copy"><h3>{availableProjects[0].title}</h3><p>{availableProjects[0].summary}</p></div>
          </div>
        </div>
      } />
    </div>
  </section>;
}
