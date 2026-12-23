"use client";

import { useState } from "react";
import { strengths, skills } from "@/data/skills";
import { site } from "@/data/site";
import { TechChip } from "@/components/ui/TechLogo";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Motion";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Experience() {
  return <section className="section shell divided matrix-section" id="approach">
    <SectionHeading {...site.sections.approach} />
    <div className="bento">
      {strengths.map((item, index) => <Reveal key={item.title} className={`bento-item bento-${index}`} delay={index * 0.05}>
        <article className="spotlight" onPointerMove={event => {
          const rect = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
          event.currentTarget.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
        }}>
          <Icon name={item.icon} size={27} /><h3>{item.title}</h3><p>{item.description}</p>
        </article>
      </Reveal>)}
    </div>
  </section>;
}

export function Skills() {
  const [selected, setSelected] = useState(0);
  return <section id="skills" className="section shell divided matrix-section">
    <SectionHeading {...site.sections.skills} />
    <div className="filter-chips" role="group" aria-label={site.sections.skills.title}>
      {skills.map((group, index) => <button key={group.group} aria-pressed={selected === index} onClick={() => setSelected(index)}>{group.group}</button>)}
    </div>
    <div className="skill-list" key={selected}>
      {skills[selected].items.map(item => <span key={item} className="skill-tile"><TechChip name={item} /></span>)}
    </div>
  </section>;
}
