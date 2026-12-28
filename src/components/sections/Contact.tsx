import { site } from "@/data/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ContactActions } from "./ContactActions";
import { ContactAvailability } from "./ContactAvailability";
import { ContactForm } from "./ContactForm";

export function Contact() {
  return (
    <section id="contact" className="section shell divided contact matrix-section">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="min-w-0 lg:col-span-6">
          <SectionHeading {...site.sections.contact} />
          <div className="mt-5">
            <ContactAvailability />
          </div>
          <p className="section-intro max-w-[46ch]">{site.ui.contactNote}</p>
          <ContactActions />
        </div>

        <div className="min-w-0 lg:col-span-6 lg:pt-6">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
