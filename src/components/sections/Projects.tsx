import { TechLogo } from "@/components/ui/TechLogo";
import { site } from "@/data/site";
import { marquee } from "@/data/skills";
import { ProjectScrollSequence } from "@/components/sections/ProjectScrollSequence";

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
  return <ProjectScrollSequence />;
}
