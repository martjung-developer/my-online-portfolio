import { TechLogo } from "@/components/ui/TechLogo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { site } from "@/data/site";
import { marquee } from "@/data/skills";
import { projects } from "@/data/projects";
import ProjectShowcase, { type ShowcaseProject } from "@/components/sections/ProjectShowcase";

const showcaseProjects: ShowcaseProject[] = projects.map(project => ({
  title: project.title,
  summary: project.description,
  built: project.buildDescription,
  tags: [...project.stack],
  image: project.screenshots[0],
  demo: project.liveUrl,
  github: project.repoUrl,
}));

export function Marquee() {
  return <div className="marquee-band" aria-label={site.ui.stack}>
    <div className="marquee-track">
      {[0, 1].map(copy => <div className="marquee-group" key={copy} aria-hidden={copy === 1}>
        {marquee.map(item => <span className="stack-item" key={item.name}><span className={`stack-symbol ${item.name === "Vercel" ? "vercel-symbol" : ""}`} tabIndex={0}><TechLogo name={item.name} size={23} alt={item.name} /></span>{item.name}</span>)}
      </div>)}
    </div>
  </div>;
}

export function Projects() {
  return (
    <section id="work" className="section divided" style={{ overflow: "visible" }}>
      <div className="shell">
        <SectionHeading {...site.sections.work} />
      </div>
      <ProjectShowcase projects={showcaseProjects} />
    </section>
  );
}
