import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { Marquee, Projects } from "@/components/sections/Projects";
import { FigmaDesigns } from "@/components/sections/FigmaDesigns";
import { Experience, Skills } from "@/components/sections/Experience";
import { Lookbook } from "@/components/sections/Lookbook";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Preloader } from "@/components/ui/Motion";
import { ScrollEffects } from "@/components/sections/ScrollEffects";
import { SiteGlitchBackground } from "@/components/ui/SiteGlitchBackground";

export default function Home() {
  return <>
    <Preloader />
    <SiteGlitchBackground />
    <Navbar />
    <ScrollEffects />
    <main>
      <Hero />
      <Marquee />
      <Projects />
      <FigmaDesigns />
      <Experience />
      <Skills />
      <Lookbook />
      <About />
      <Contact />
    </main>
    <Footer />
  </>;
}
