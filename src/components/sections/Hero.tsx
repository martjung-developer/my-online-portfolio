import { site } from "@/data/site";
import { hero } from "@/data/hero";
import { heroChips } from "@/data/skills";
import { Icon } from "@/components/ui/Icon";
import { TechLogo } from "@/components/ui/TechLogo";
import { HeroPortrait } from "./HeroPortrait";
import { HeroRole } from "./HeroRole";

export function Hero() {
  return <section id="top" className="hero">
    <div className="hero-glows" aria-hidden="true"><i /><i /><i /></div>
    <div className="hero-layout shell">
      <div className="hero-copy">
        <div className="availability-pill"><span />{hero.availability}</div>
        <p className="hero-greeting">{hero.greeting}</p>
        <h1>{site.firstName} <em>{site.lastName}</em></h1>
        <HeroRole />
        <p className="hero-description">{hero.description}</p>
        <div className="hero-chips" aria-label="Technologies">
          {heroChips.map(name => <span className="hero-tech-icon" key={name} title={name} tabIndex={0}><TechLogo name={name} size={27} alt={name} /></span>)}
        </div>
        <div className="hero-actions">
          <a className="button primary" href="#work">{site.ui.viewProjects}<Icon name="arrow" /></a>
          <a className="button secondary" href={site.cvUrl} download={site.cvFileName}>{site.ui.downloadCv}<Icon name="download" /></a>
        </div>
        <div className="hero-socials">
          <a href={hero.github} target="_blank" rel="noopener noreferrer"><Icon name="github" />{site.ui.github}</a>
          <a href={hero.email}><Icon name="mail" />{site.ui.email}</a>
        </div>
      </div>
      <HeroPortrait />
    </div>
  </section>;
}
