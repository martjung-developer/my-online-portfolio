import { site, highlightLabels } from "@/data/site";
import { projects } from "@/data/projects";
import { Count, Reveal } from "@/components/ui/Motion";
import Lanyard from "@/components/lanyard/Lanyard";
import { SectionHeading } from "@/components/ui/SectionHeading";

const stats = [
  { label: highlightLabels.projects, value: projects.length },
  { label: highlightLabels.technologies, value: new Set(projects.flatMap(project => [...project.stack])).size },
  { label: highlightLabels.platforms, value: 2 },
];

export function About() {
  return <section id="about" className="section shell divided matrix-section">
    <div className="about-grid">
      <div className="about-copy">
        <SectionHeading {...site.sections.about} />
        <Reveal><p className="bio">{site.bio}</p></Reveal>
        <div className="stats">{stats.map(stat => <div key={stat.label}><strong><Count value={stat.value} /></strong><span>{stat.label}</span></div>)}</div>
      </div>
    <div className="lanyard-stage">
      <Lanyard
        frontImage="/images/profile/lanyard-front.png"
        backImage="/images/profile/lanyard-back.png"
        cardColor="#14213D"
        strapColor="#14213D"
        metal="silver"
        orientation="portrait"
      />
    </div>
    </div>
  </section>;
}
