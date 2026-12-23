import { TechLogo } from "@/components/ui/TechLogo";
import { projects } from "@/data/projects";
import Image from "next/image";
import { isLandscapeScreenshot } from "@/data/projects";
import { ProjectScreenshot } from "@/components/projects/ProjectScreenshot";
import { site } from "@/data/site";
import { marquee } from "@/data/skills";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Marquee() {
  return <div className="marquee-band" aria-label={site.ui.stack}>
    <div className="marquee-track">
      {[0, 1].map(copy => <div className="marquee-group" key={copy} aria-hidden={copy === 1}>
        {marquee.map(item => <span className="stack-item" key={item.name}><span className={`stack-symbol ${item.name === "Vercel" ? "vercel-symbol" : ""}`}><TechLogo name={item.name} size={23} alt={item.name} /></span>{item.name}</span>)}
      </div>)}
    </div>
  </div>;
}

export function Projects() {
  return <section id="work" className="project-showcase">
    <div className="shell showcase-inner">
      <SectionHeading {...site.sections.work} />
      <div className="project-stack">
        {projects.map((project, index) => <article className={`project-showcase-card${index % 2 ? " is-reversed" : ""}`} key={project.slug}>
          <div className="project-showcase-preview">
            {isLandscapeScreenshot(project.screenshots[0])
              ? <div className="project-desktop-device"><div className="project-desktop-screen"><ProjectScreenshot src={project.screenshots[0]} title={project.title} wide priority={index === 0} /></div><Image src="/templates/desktop-template.png" alt="" fill sizes="(max-width: 700px) 90vw, 520px" priority={index === 0} /></div>
              : <div className="project-phone-device"><div className="project-phone-screen"><ProjectScreenshot src={project.screenshots[0]} title={project.title} priority={index === 0} /></div><Image src="/templates/phone-template.png" alt="" fill sizes="(max-width: 700px) 70vw, 300px" priority={index === 0} /></div>}
          </div>
          <div className="project-showcase-copy"><span className="project-showcase-number">{String(index + 1).padStart(2, "0")}</span><h3>{project.title}</h3><p>{project.summary}</p><div className="project-showcase-stack">{project.stack.map(name => <span key={name}>{name}</span>)}</div><div className="project-showcase-links"><a href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live demo ↗</a><a href={project.repoUrl} target="_blank" rel="noopener noreferrer">GitHub ↗</a></div></div>
        </article>)}
      </div>
    </div>
  </section>;
}
