import { site } from "@/data/site";
import { ResourceLink } from "@/components/ui/ResourceLink";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Contact() {
  return <section id="contact" className="section shell divided contact matrix-section">
    <SectionHeading {...site.sections.contact} />
    <p className="section-intro">{site.ui.contactNote}</p>
    <div className="contact-links">
      <ResourceLink className="button primary" href={site.email ? `mailto:${site.email}` : null} icon="mail">{site.ui.email}</ResourceLink>
      <ResourceLink className="button secondary" href={site.github} icon="github">{site.ui.github}</ResourceLink>
      <ResourceLink className="button secondary" href={site.linkedin} icon="linkedin">{site.ui.linkedin}</ResourceLink>
    </div>
  </section>;
}
